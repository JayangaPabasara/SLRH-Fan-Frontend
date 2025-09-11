import React, { useEffect, useRef, useState, useCallback } from "react";
import { useParams, useLocation } from "react-router-dom";
import api from "../../utils/api";
import NavBar from "../../components/layout/NavBar";
import Footer from "../../components/layout/Footer";
import {
  MessageSquare,
  X,
  Trophy,
  Zap,
  Users,
  ExternalLink,
  Monitor,
} from "lucide-react";
import { BsLayoutSidebar } from "react-icons/bs";
import { io as socketIOClient } from "socket.io-client";
import {
  createPopoutWindow,
  setupPopoutWindowHandlers,
} from "../../utils/popoutLeaderboard";

const LiveStream = () => {
  const { id } = useParams();
  const location = useLocation();

  const [stream, setStream] = useState(location.state?.stream || null);
  const [chatVisible, setChatVisible] = useState(true);
  const [chatPosition, setChatPosition] = useState("right");
  const [leaderboard, setLeaderboard] = useState([]);
  const [loadingLeaderboard, setLoadingLeaderboard] = useState(true);
  const [connectionStatus, setConnectionStatus] = useState("Connecting...");
  const [updatedEntries, setUpdatedEntries] = useState(new Set());
  const [isLeaderboardPopped, setIsLeaderboardPopped] = useState(false);
  const [leaderboardVisible, setLeaderboardVisible] = useState(true);

  const socketRef = useRef(null);
  const popoutWindowRef = useRef(null);
  const popoutHandlersRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);

  const clearHighlight = useCallback((entryId) => {
    setTimeout(() => {
      setUpdatedEntries((prev) => {
        const next = new Set(prev);
        next.delete(entryId);
        return next;
      });
    }, 2000);
  }, []);

  useEffect(() => {
    const fetchStream = async () => {
      if (!stream) {
        try {
          const res = await api.get(`/live-coverage/fetch/public/stream/${id}`);
          setStream(res.data.data);
        } catch (error) {
          console.error("Error fetching stream:", error);
        }
      }
    };
    fetchStream();
  }, [id, stream]);

  // Helper to extract YouTube ID from different URL forms
  const extractYouTubeId = (url) => {
    if (!url) return null;
    try {
      const urlObj = new URL(url);

      if (
        urlObj.hostname.includes("youtube.com") &&
        urlObj.searchParams.has("v")
      ) {
        return urlObj.searchParams.get("v");
      }
      if (urlObj.hostname.includes("youtu.be")) {
        return urlObj.pathname.slice(1);
      }
      if (
        urlObj.hostname.includes("youtube.com") &&
        urlObj.pathname.startsWith("/embed/")
      ) {
        return urlObj.pathname.split("/embed/")[1].split("?")[0];
      }

      // if passed a raw id
      if (/^[\w-]{6,}$/.test(url)) return url;

      return null;
    } catch {
      if (/^[\w-]{6,}$/.test(url)) return url;
      return null;
    }
  };

  const socketBaseUrl = api.defaults.baseURL
    ? api.defaults.baseURL.replace(/\/api\/?$/, "")
    : window.location.origin;

  // Create/popout leaderboard
  const createPopoutLeaderboard = useCallback(() => {
    if (popoutWindowRef.current && !popoutWindowRef.current.closed) {
      popoutWindowRef.current.focus();
      return;
    }

    try {
      const popoutWindow = createPopoutWindow(stream?.name || "Race");
      popoutWindowRef.current = popoutWindow;
      setIsLeaderboardPopped(true);

      const handlers = setupPopoutWindowHandlers(popoutWindow);
      popoutHandlersRef.current = handlers;

      // initialize popout with current state
      if (handlers.updateLeaderboard)
        handlers.updateLeaderboard(leaderboard || []);
      if (handlers.updateConnectionStatus)
        handlers.updateConnectionStatus(connectionStatus);
    } catch (err) {
      console.error("Popout creation failed:", err);
      alert(err.message || "Failed to open popout window.");
    }
  }, [stream, leaderboard, connectionStatus]);

  useEffect(() => {
    if (
      popoutHandlersRef.current &&
      popoutWindowRef.current &&
      !popoutWindowRef.current.closed
    ) {
      try {
        popoutHandlersRef.current.updateLeaderboard?.(leaderboard || []);
      } catch (err) {}
    }
  }, [leaderboard]);

  useEffect(() => {
    if (
      popoutHandlersRef.current &&
      popoutWindowRef.current &&
      !popoutWindowRef.current.closed
    ) {
      try {
        popoutHandlersRef.current.updateConnectionStatus?.(connectionStatus);
      } catch (err) {}
    }
  }, [connectionStatus]);

  // cleanup popout if user closes it manually
  useEffect(() => {
    const interval = setInterval(() => {
      if (popoutWindowRef.current && popoutWindowRef.current.closed) {
        popoutWindowRef.current = null;
        popoutHandlersRef.current = null;
        setIsLeaderboardPopped(false);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Main socket + initial leaderboard fetch effect
  useEffect(() => {
    if (!stream) return;

    const raceId = stream.raceId || stream._id;
    console.log("Setting up socket connection for race:", raceId);

    const fetchLeaderboard = async () => {
      setLoadingLeaderboard(true);
      try {
        const res = await api.get(`/leaderboard/public/${raceId}`);
        console.log("Initial leaderboard fetch:", res.data.data);
        setLeaderboard(res.data.data || []);
      } catch (err) {
        console.error("Error fetching leaderboard:", err);
        setLeaderboard([]);
      } finally {
        setLoadingLeaderboard(false);
      }
    };

    fetchLeaderboard();

    // Clear any existing reconnect timeout
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }

    // connect to socket server
    socketRef.current = socketIOClient(socketBaseUrl, {
      transports: ["websocket", "polling"],
      upgrade: true,
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelayMax: 5000,
      timeout: 20000,
      path: "/socket.io",
    });

    socketRef.current.on("connect", () => {
      console.log("Socket connected:", socketRef.current.id);
      setConnectionStatus("Connected");
      
      // join the race room with consistent string format
      const raceRoomId = String(raceId);
      console.log("Joining race room:", raceRoomId);
      socketRef.current.emit("joinRace", raceRoomId);
      
      // Request current leaderboard after joining
      setTimeout(() => {
        console.log("Requesting leaderboard refresh after connection");
        fetchLeaderboard();
      }, 1000);
    });

    socketRef.current.on("connect_error", (err) => {
      console.error("Socket connect_error:", err);
      setConnectionStatus("Connection Error");
    });

    // Handle full leaderboard updates
    socketRef.current.on("leaderboardFull", (data) => {
      console.log("Received leaderboardFull event:", data);
      if (Array.isArray(data)) {
        const sortedData = data.slice().sort((a, b) => (a.position || 999) - (b.position || 999));
        setLeaderboard(sortedData);
        
        // Update popout window
        if (
          popoutHandlersRef.current &&
          popoutWindowRef.current &&
          !popoutWindowRef.current.closed
        ) {
          try {
            popoutHandlersRef.current.updateLeaderboard?.(sortedData);
          } catch (err) {}
        }
      }
    });

    // Handle individual entry updates
    socketRef.current.on("leaderboardUpdated", (entry) => {
      console.log("Received leaderboardUpdated event:", entry);
      if (!entry || !entry._id) {
        console.warn("Invalid entry received:", entry);
        return;
      }

      setUpdatedEntries((prev) => {
        const next = new Set(prev);
        next.add(entry._id);
        return next;
      });
      clearHighlight(entry._id);

      // update popout entry
      if (
        popoutHandlersRef.current &&
        popoutWindowRef.current &&
        !popoutWindowRef.current.closed
      ) {
        try {
          popoutHandlersRef.current.updateLeaderboardEntry?.(entry);
        } catch (err) {}
      }

      // update in-page leaderboard
      setLeaderboard((prev) => {
        const idx = prev.findIndex((p) => String(p._id) === String(entry._id));
        let next = [...prev];
        if (idx === -1) {
          console.log("Adding new entry to leaderboard:", entry);
          next.push(entry);
        } else {
          console.log("Updating existing entry in leaderboard:", entry);
          next[idx] = { ...next[idx], ...entry };
        }
        return next
          .slice()
          .sort((a, b) => (a.position || 999) - (b.position || 999));
      });
    });

    socketRef.current.on("disconnect", (reason) => {
      console.log("Socket disconnected:", reason);
      setConnectionStatus("Disconnected");
      
      // Set up automatic reconnection
      reconnectTimeoutRef.current = setTimeout(() => {
        if (socketRef.current && !socketRef.current.connected) {
          console.log("Attempting manual reconnection...");
          socketRef.current.connect();
        }
      }, 3000);
    });

    socketRef.current.on("reconnect", (attemptNumber) => {
      console.log("Socket reconnected after", attemptNumber, "attempts");
      setConnectionStatus("Connected");
      
      // Rejoin the race room
      const raceRoomId = String(raceId);
      console.log("Rejoining race room after reconnect:", raceRoomId);
      socketRef.current.emit("joinRace", raceRoomId);
      
      // Refresh leaderboard data
      fetchLeaderboard();
    });

    socketRef.current.on("error", (error) => {
      console.error("Socket error:", error);
      setConnectionStatus("Error");
    });

    // Test socket connection
    socketRef.current.on("connect", () => {
      // Send a test event to verify connection
      console.log("Testing socket connection...");
      socketRef.current.emit("test", { message: "Connection test" });
    });

    // cleanup on unmount or stream change
    return () => {
      console.log("Cleaning up socket connection");
      
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      
      try {
        if (socketRef.current && socketRef.current.connected) {
          socketRef.current.emit("leaveRace", String(raceId));
          socketRef.current.disconnect();
        }
      } catch (err) {
        console.error("Error during socket cleanup:", err);
      }
      socketRef.current = null;
    };
  }, [stream, socketBaseUrl, clearHighlight]);

  // close popout on main unmount
  useEffect(() => {
    return () => {
      if (popoutWindowRef.current && !popoutWindowRef.current.closed) {
        try {
          popoutWindowRef.current.close();
        } catch {}
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
    };
  }, []);

  // If stream not available yet
  if (!stream) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-neutral-900 to-black text-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-yellow-500 mx-auto mb-4"></div>
          <p className="text-xl">Loading stream...</p>
        </div>
      </div>
    );
  }

  const videoId = extractYouTubeId(stream.liveCoverage?.liveRaceLink);
  const raceId = stream.raceId || stream._id;

  return (
    <>
      <NavBar />
      <div className="w-full mt-18 min-h-screen bg-neutral-900 px-4 py-6">
        {/* Header with connection status */}
        <div className="text-center mb-6">
          <h2 className="text-4xl font-bold font-bebas tracking-wider mb-2 bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
            {stream.name}
          </h2>
          <div className="flex items-center justify-center gap-2 text-sm">
            <div
              className={`w-3 h-3 rounded-full ${
                connectionStatus === "Connected"
                  ? "bg-green-500 animate-pulse"
                  : connectionStatus === "Connecting..."
                  ? "bg-yellow-500 animate-pulse"
                  : "bg-red-500"
              }`}
            />
            <span className="text-gray-300 font-roboto">
              {connectionStatus} {socketRef.current?.id ? `(${socketRef.current.id})` : ''}
            </span>
          </div>
          <div className="text-xs text-gray-500 mt-1">
            Race ID: {raceId} | Leaderboard entries: {leaderboard.length}
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center font-bebas tracking-wider justify-center gap-4 mb-6 flex-wrap">
          <button
            onClick={() => setChatVisible((prev) => !prev)}
            className="px-6 py-3 text-white rounded-lg bg-gradient-to-r from-yellow-600 to-orange-600 font-semibold flex items-center gap-2 hover:from-yellow-500 hover:to-orange-500 transform hover:scale-105 transition-all duration-200 shadow-lg"
          >
            {chatVisible ? (
              <>
                <X className="w-4 h-4" /> Hide Chat
              </>
            ) : (
              <>
                <MessageSquare className="w-4 h-4" /> Show Chat
              </>
            )}
          </button>

          <button
            onClick={() =>
              setChatPosition((prev) => (prev === "right" ? "left" : "right"))
            }
            disabled={!chatVisible}
            className={`px-6 py-3 text-white rounded-lg font-semibold flex items-center gap-2 transform transition-all duration-200 shadow-lg ${
              chatVisible
                ? "bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 hover:scale-105"
                : "bg-gray-600 cursor-not-allowed opacity-50"
            }`}
          >
            <BsLayoutSidebar className="w-4 h-4" />
            Move Chat {chatPosition === "right" ? "Left" : "Right"}
          </button>

          <button
            onClick={() => setLeaderboardVisible((prev) => !prev)}
            className="px-6 py-3 rounded-lg bg-gradient-to-r from-green-600 to-teal-600 text-white font-semibold flex items-center gap-2 hover:from-green-500 hover:to-teal-500 transform hover:scale-105 transition-all duration-200 shadow-lg"
          >
            {leaderboardVisible ? (
              <>
                <X className="w-4 h-4" /> Hide Leaderboard
              </>
            ) : (
              <>
                <Trophy className="w-4 h-4" /> Show Leaderboard
              </>
            )}
          </button>

          <button
            onClick={createPopoutLeaderboard}
            className="px-6 py-3 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold flex items-center gap-2 hover:from-purple-500 hover:to-pink-500 transform hover:scale-105 transition-all duration-200 shadow-lg"
          >
            <ExternalLink className="w-4 h-4" />
            Pop-out Leaderboard
          </button>

          {isLeaderboardPopped && (
            <div className="px-4 py-2 bg-green-500/20 text-green-300 rounded-lg flex items-center gap-2 text-sm">
              <Monitor className="w-4 h-4" />
              Leaderboard is popped out
            </div>
          )}
        </div>

        {/* Layout */}
        <div
          className={`flex flex-col lg:flex-row gap-6 ${
            chatPosition === "left" ? "lg:flex-row-reverse" : ""
          }`}
        >
          {/* Video */}
          <div className="flex-1">
            {videoId ? (
              <div className="relative group">
                <iframe
                  src={`https://www.youtube.com/embed/${videoId}`}
                  title={stream.name}
                  className="w-full aspect-video rounded-xl shadow-2xl border border-white/20 transition-transform duration-300 group-hover:scale-[1.02]"
                  allowFullScreen
                />
                <div className="absolute font-roboto top-4 left-4 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-semibold flex items-center gap-2">
                  <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                  LIVE
                </div>
                {isLeaderboardPopped && (
                  <div className="absolute top-4 font-roboto right-4 bg-purple-500 text-white px-3 py-1 rounded-full text-sm font-semibold flex items-center gap-2">
                    <Monitor className="w-3 h-3" />
                    Leaderboard Popped
                  </div>
                )}
              </div>
            ) : (
              <div className="w-full aspect-video rounded-xl bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center border border-white/10">
                <p className="text-gray-400">Invalid video URL</p>
              </div>
            )}
          </div>

          {/* Chat */}
          {chatVisible && videoId && (
            <div className="w-full lg:w-1/3 bg-white/5 backdrop-blur-lg rounded-xl shadow-2xl border border-white/10 flex flex-col h-[500px] overflow-hidden">
              <div className="p-4 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-blue-600/20 to-purple-600/20">
                <h3 className="text-lg font-bebas tracking-wider text-white font-semibold flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Live Chat
                </h3>
              </div>

              <iframe
                src={`https://www.youtube.com/live_chat?v=${videoId}&embed_domain=${window.location.hostname}`}
                title="YouTube Live Chat"
                className="w-full flex-1 rounded-b-xl"
                frameBorder="0"
              />
            </div>
          )}
        </div>

        {/* Leaderboard */}
        {leaderboardVisible && !isLeaderboardPopped && (
          <section className="mt-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-2xl font-bold font-bebas tracking-wider text-white flex items-center gap-2">
                <Trophy className="w-6 h-6 text-yellow-500" />
                Live Leaderboard
              </h3>
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <Zap className="w-4 h-4" />
                <span>Race: {raceId}</span>
              </div>
            </div>

            <div className="bg-white/5 backdrop-blur-lg rounded-xl border border-white/10 shadow-2xl overflow-hidden">
              {loadingLeaderboard ? (
                <div className="py-12 text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-yellow-500 mx-auto mb-4" />
                  <p className="text-gray-300">Loading leaderboard...</p>
                </div>
              ) : leaderboard?.length === 0 ? (
                <div className="py-12 text-center text-gray-400">
                  <Trophy className="w-16 h-16 mx-auto mb-4 opacity-30" />
                  <p>Leaderboard not initialized.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-gradient-to-r from-gray-800 to-gray-700 border-b border-white/10">
                      <tr className="text-gray-300 font-bebas tracking-wider">
                        <th className="py-4 px-4 font-semibold">Position</th>
                        <th className="py-4 px-4 font-semibold">Driver</th>
                        <th className="py-4 px-4 font-semibold">Team</th>
                        <th className="py-4 px-4 font-semibold">Lap</th>
                        <th className="py-4 px-4 font-semibold">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {leaderboard
                        .slice()
                        .sort(
                          (a, b) => (a.position || 999) - (b.position || 999)
                        )
                        .map((row, index) => (
                          <tr
                            key={row._id || `${row.driverName}-${row.position}`}
                            className={`border-t border-white/5 font-montserrat hover:bg-white/10 transition-all duration-300 ${
                              updatedEntries.has(row._id)
                                ? "bg-gradient-to-r from-yellow-500/20 to-orange-500/20 animate-pulse"
                                : ""
                            } ${
                              index === 0
                                ? "bg-gradient-to-r from-yellow-500/10 to-transparent"
                                : index === 1
                                ? "bg-gradient-to-r from-gray-400/10 to-transparent"
                                : index === 2
                                ? "bg-gradient-to-r from-orange-600/10 to-transparent"
                                : ""
                            }`}
                          >
                            <td className="py-4 px-4 text-lg font-bold">
                              <div className="flex text-white items-center gap-2">
                                {index === 0 && (
                                  <Trophy className="w-5 h-5 text-yellow-500" />
                                )}
                                {index === 1 && (
                                  <Trophy className="w-5 h-5 text-gray-400" />
                                )}
                                {index === 2 && (
                                  <Trophy className="w-5 h-5 text-orange-600" />
                                )}
                                {row.position}
                              </div>
                            </td>
                            <td className="py-4 px-4 font-semibold text-white">
                              {row.driverName}
                            </td>
                            <td className="py-4 px-4 text-gray-300">
                              {row.team}
                            </td>
                            <td className="py-4 px-4 font-mono text-blue-400">
                              {row.lap}
                            </td>
                            <td className="py-4 px-4">
                              <span
                                className={`px-3 py-1 rounded-full text-xs font-semibold transition-all duration-300 ${
                                  row.status === "In Track"
                                    ? "bg-green-500 text-white shadow-lg shadow-green-500/30"
                                    : row.status === "Pit Stop"
                                    ? "bg-yellow-500 text-black shadow-lg shadow-yellow-500/30"
                                    : row.status === "Finished"
                                    ? "bg-blue-500 text-white shadow-lg shadow-blue-500/30"
                                    : "bg-red-500 text-white shadow-lg shadow-red-500/30"
                                }`}
                              >
                                {row.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Floating fullscreen tip */}
        {isLeaderboardPopped && (
          <div className="fixed bottom-6 right-6 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-4 py-3 rounded-lg shadow-2xl border border-white/20 max-w-sm animate-bounce">
            <div className="flex items-center gap-2 mb-1">
              <Monitor className="w-4 h-4" />
              <span className="font-semibold text-sm">Pro Tip!</span>
            </div>
            <p className="text-xs opacity-90">
              Click the fullscreen button on the video for best viewing while
              keeping the leaderboard in a separate window.
            </p>
          </div>
        )}
      </div>
      <Footer />
    </>
  );
};

export default LiveStream;