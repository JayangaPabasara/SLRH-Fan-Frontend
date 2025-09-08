import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Calendar,
  Flag,
  MapPin,
  Newspaper,
  Route,
  Trophy,
  Tv,
  Users,
  X,
} from "lucide-react";
import api from "../../utils/api";
import NavBar from "../../components/layout/NavBar";
import Footer from "../../components/layout/Footer";
import { BiBroadcast } from "react-icons/bi";
import { motion, AnimatePresence } from "framer-motion";
import Header from "../../components/layout/Header";
import HeaderImage from "../../assets/images/NewsandblogHeader.jpg";

const LiveCoverage = () => {
  const [blogs, setBlogs] = useState([]);
  const [streams, setStreams] = useState([]);
  const [participantsModal, setParticipantsModal] = useState({
    open: false,
    participants: [],
  });
  const navigate = useNavigate();

  // Fetch Blogs and Streams
  useEffect(() => {
    const fetchData = async () => {
      try {
        const blogsRes = await api.get("/live-coverage/fetch/public/blog");
        const streamsRes = await api.get("/live-coverage/fetch/public/stream");

        // Only approved blogs
        const approvedBlogs = blogsRes.data.data.filter(
          (b) => b.adminApproval === true
        );
        setBlogs(approvedBlogs);

        console.log("Fetched Blogs:", approvedBlogs);

        // Only Live streams
        const liveStreams = streamsRes.data.data.filter(
          (s) => s.liveCoverage.streamStatus === "Live"
        );

        setStreams(liveStreams);
      } catch (error) {
        console.error("Error fetching live coverage data:", error);
      }
    };

    fetchData();

    // Polling to refresh streams
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  const openParticipantsModal = (participants) => {
    setParticipantsModal({ open: true, participants });
  };

  const closeParticipantsModal = () => {
    setParticipantsModal({ open: false, participants: [] });
  };

  return (
    <>
      <NavBar />
      <div className="w-full min-h-screen mt-18 bg-neutral-900 text-white">
        <Header
          backgroundImage={HeaderImage}
          title={"Live Racing Coverage"}
          subtitle={
            "Explore live blogs and streams from current and past racing events across Sri Lanka."
          }
        />

        {/* Live Blogs */}
        <section className="px-6 py-14">
          <div className="flex items-center gap-2">
            <BiBroadcast className="w-5 h-5 -mt-7 text-red-400" />
            <h2 className="text-2xl font-bebas font-bold mb-5">Live Blogs</h2>
          </div>

          {blogs.length === 0 ? (
            <div className="flex items-center gap-2 text-gray-400">
              <Newspaper className="w-5 h-5" />
              <p>No live blogs available right now.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {blogs.map((blog) => (
                <div
                  key={blog._id}
                  onClick={() =>
                    navigate(`/racing/live/blog/${blog._id}`, {
                      state: { blog },
                    })
                  }
                  className="cursor-pointer bg-blue-500/10 backdrop-blur-md border border-white/20 rounded-xl shadow-lg hover:scale-105 transition transform"
                >
                  <iframe
                    src={blog.urlOrVideoId}
                    title={blog.title}
                    className="w-full h-40 rounded-t-xl"
                    allowFullScreen
                  ></iframe>
                  <div className="p-4">
                    <h3 className="font-semibold font-bebas tracking-wider text-lg mb-2">
                      {blog.title}
                    </h3>
                    <p className="text-gray-400 font-montserrat text-sm">
                      {blog.description.slice(0, 200)}...
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Live Streams */}
        <section className="px-7 py-4">
          <div className="flex items-center gap-2">
            <Flag className="w-5 h-5 -mt-5 text-yellow-400" />
            <h2 className="text-2xl font-bebas tracking-wider font-bold mb-5">
              Live Streams
            </h2>
          </div>

          {streams.length === 0 ? (
            <div className="flex items-center gap-2 text-gray-400">
              <Tv className="w-5 h-5" />
              <p>No live streams available right now.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {streams.map((stream) => (
                <div
                  key={stream._id}
                  onClick={() =>
                    navigate(`/racing/live/stream/${stream._id}`, {
                      state: { stream },
                    })
                  }
                  className="bg-blue-500/10 relative backdrop-blur-md border border-white/20 rounded-xl cursor-pointer shadow-lg hover:scale-[1.03] hover:shadow-xl transition-transform duration-300"
                >
                  {/* Embedded Stream */}
                  <iframe
                    src={stream.liveCoverage.liveRaceLink}
                    title={stream.name}
                    className="w-full h-40 rounded-t-xl"
                    allowFullScreen
                  ></iframe>

                  {/* Live / Offline Badge */}
                  <span
                    className={`absolute font-roboto top-3 right-3 px-3 py-1 text-xs rounded-full shadow-md ${
                      stream.liveCoverage.streamStatus === "Live"
                        ? "bg-red-600 text-white animate-pulse shadow-red-500/50"
                        : "bg-gray-600 text-gray-200"
                    }`}
                  >
                    {stream.liveCoverage.streamStatus}
                  </span>

                  {/* Card Body */}
                  <div className="p-4">
                    <h3 className="font-semibold font-bebas tracking-wider text-lg mb-2 flex items-center gap-2">
                      {stream.name}
                    </h3>

                    {/* Location and Circuit */}
                    <p className="text-gray-400 font-montserrat text-sm flex items-center gap-2 mb-3">
                      <MapPin className="w-4 h-4 text-red-400" />{" "}
                      {stream.location}
                      <span className="flex items-center gap-1">
                        <Route className="w-4 h-4 text-blue-400" />{" "}
                        {stream.trackName}
                      </span>
                    </p>

                    {/* Badges */}
                    <div className="flex flex-wrap gap-2 text-xs font-roboto mb-3">
                      {stream.isChampionship && (
                        <span className="flex items-center  gap-1 bg-gradient-to-r from-indigo-500 to-purple-500 text-white px-2 py-1 rounded-full shadow-md animate-pulse">
                          <Trophy className="w-3 h-3" /> Championship
                        </span>
                      )}
                      <span className="flex items-center gap-1 px-2 py-1 bg-green-500/90 text-white rounded-full shadow-sm">
                        <Calendar className="w-3 h-3" /> {stream.season}
                      </span>
                    </div>

                    {/* View participants Button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openParticipantsModal(stream.participants);
                      }}
                      className="mt-2 px-3 py-2 text-white w-full font-bebas tracking-wider flex items-center justify-center gap-2 bg-yellow-600 text-sm font-semibold rounded-lg shadow-md hover:bg-yellow-500 hover:shadow-lg transition-all duration-300"
                    >
                      <Users className="w-4 h-4" /> View Participants
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Participants Modal */}
        <AnimatePresence>
          {participantsModal.open && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            >
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 25 }}
                className="bg-white/10 backdrop-blur-md rounded-2xl shadow-2xl w-full max-w-md relative p-6"
              >
                {/* Close Button */}
                <button
                  onClick={closeParticipantsModal}
                  className="absolute top-4 right-4 text-white hover:text-yellow-400 transition"
                >
                  <X className="w-5 h-5" />
                </button>

                {/* Modal Title */}
                <h3 className="text-2xl font-bold text-white mb-5 text-center">
                  Participants
                </h3>

                {/* Participant List */}
                <ul className="max-h-72 overflow-y-auto space-y-3">
                  {participantsModal.participants.map((p, idx) => (
                    <li
                      key={p.playerId || idx}
                      className="bg-white/5 backdrop-blur-sm rounded-lg p-3 flex flex-col sm:flex-row sm:justify-between sm:items-center shadow-sm hover:bg-white/10 transition"
                    >
                      <p className="text-white font-semibold text-base">
                        {p.playerName}
                      </p>
                      <p className="text-gray-300 text-sm mt-1 sm:mt-0">
                        Team:{" "}
                        <span className="text-yellow-400">{p.teamName}</span> |
                        Starting Position:{" "}
                        <span className="text-yellow-400">
                          {p.startingPosition}
                        </span>
                      </p>
                    </li>
                  ))}
                </ul>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <Footer />
    </>
  );
};

export default LiveCoverage;
