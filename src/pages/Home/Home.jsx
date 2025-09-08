import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import NavBar from "../../components/layout/NavBar";
import Footer from "../../components/layout/Footer";
import HeroSection from "../../components/layout/HeroSection";
import { raceAPI, standingsAPI } from "../../utils/api";
import { Calendar, Clock, ChevronLeft, ChevronRight, Flag } from "lucide-react";
import {
  motion,
  AnimatePresence,
  useInView,
  useAnimation,
} from "framer-motion";
import LatestNews from "../../components/layout/LatestNews";
import LatestRaceResult from "../../components/layout/LatestRaceResult";
import ContactMedia from "../../components/layout/ContactMedia";

const ms = (d) => d * 24 * 60 * 60 * 1000;

const computeRemaining = (targetDate) => {
  const now = new Date();
  const diff = targetDate - now;
  if (diff <= 0) return { d: 0, h: 0, m: 0, s: 0 };
  const d = Math.floor(diff / (1000 * 60 * 60 * 24));
  const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const m = Math.floor((diff / (1000 * 60)) % 60);
  const s = Math.floor((diff / 1000) % 60);
  return { d, h, m, s };
};

const playTikSound = () => {
  try {
    const audioContext = new (window.AudioContext ||
      window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(
      600,
      audioContext.currentTime + 0.1
    );

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(
      0.01,
      audioContext.currentTime + 0.1
    );

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.1);
  } catch {
    console.log("Audio not supported");
  }
};

const CountdownTimer = ({
  targetDate,
  name,
  raceIndex,
  totalRaces,
  onNavigate,
}) => {
  const [remain, setRemain] = useState(() => computeRemaining(targetDate));

  useEffect(() => {
    const id = setInterval(() => {
      setRemain(computeRemaining(targetDate));
    }, 1000);
    return () => clearInterval(id);
  }, [targetDate]);

  const renderBlock = (value, label) => (
    <div className="flex flex-col items-center w-16 sm:w-20">
      <div className="relative h-14 sm:h-16 flex items-center justify-center">
        <AnimatePresence mode="popLayout">
          <motion.span
            key={value}
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="absolute text-3xl sm:text-4xl lg:text-5xl font-mono font-bold bg-gradient-to-r from-blue-400 to-cyan-400 text-transparent bg-clip-text drop-shadow"
          >
            {String(value).padStart(2, "0")}
          </motion.span>
        </AnimatePresence>
      </div>
      <div className="text-[10px] sm:text-xs text-gray-400 uppercase tracking-wider mt-1">
        {label}
      </div>
    </div>
  );

  return (
    <motion.div
      className="flex flex-col w-full"
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
    >
      <div className="flex gap-2 items-center text-white mb-2">
        <motion.div
          className="bg-[#00FFFC] h-2 w-2 rounded-full"
          animate={{ scale: [1, 1.4, 1], opacity: [1, 0.6, 1] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
        />
        <span className="font-bebas">Count Down to</span>
      </div>

      <div className="flex items-center justify-between mb-3">
        <div className="text-xl sm:text-2xl font-bebas text-[#00FFFC] font-semibold tracking-wide">
          {name}
        </div>
        <div className="text-xs text-gray-400">
          {raceIndex + 1} / {totalRaces}
        </div>
      </div>

      <div className="flex items-center font-montserrat justify-between sm:justify-evenly gap-3 sm:gap-6 p-3 sm:p-4">
        {renderBlock(remain.d, "Days")}
        {renderBlock(remain.h, "Hours")}
        {renderBlock(remain.m, "Minutes")}
        {renderBlock(remain.s, "Seconds")}
      </div>

      <motion.button
        onClick={onNavigate}
        className="mt-4 self-center px-6 py-2 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-semibold shadow-md hover:shadow-lg transition-all duration-300 flex items-center gap-2"
        whileHover={{ scale: 1.05, x: 5 }}
        whileTap={{ scale: 0.95 }}
      >
        View Event
        <motion.span
          animate={{ x: [0, 5, 0] }}
          transition={{ repeat: Infinity, duration: 1.2 }}
        >
          →
        </motion.span>
      </motion.button>
    </motion.div>
  );
};

const PlayerCard = ({ player, index, onClick }) => {
  const profile =
    player.playerDoc?.profilePicture || player.profilePicture || "";
  const name = player.playerName || player.playerDoc?.name || "Player";
  let achievement = "Top performer";

  if (player.playerDoc?.bestAchievement) {
    try {
      const parsed = JSON.parse(player.playerDoc.bestAchievement);
      achievement = Array.isArray(parsed) ? parsed[0] : parsed;
    } catch {
      achievement = player.playerDoc.bestAchievement;
    }
  }

  const rotate = index === 0 ? "-rotate-6" : "rotate-6";
  const translateX = index === 0 ? "-translate-x-4" : "translate-x-4";

  return (
    <motion.div
      className="flex-1 flex flex-col items-center cursor-pointer"
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      transition={{ duration: 0.2 }}
      onClick={onClick}
    >
      <motion.div
        className={`relative ${rotate} ${translateX}`}
        whileHover={{ rotate: 0, translateX: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      >
        <motion.img
          src={profile || "/assets/default-player.jpg"}
          alt={name}
          className="w-32 sm:w-40 h-44 sm:h-56 object-cover rounded-xl shadow-xl border-2 border-white/10 hover:border-[#00FFFC]/50 transition-all duration-300"
          style={{ objectPosition: "center" }}
          whileHover={{
            boxShadow: "0 20px 40px rgba(0, 255, 252, 0.3)",
            scale: 1.02,
          }}
          transition={{ duration: 0.2 }}
        />

        <motion.div
          className="absolute -top-2 -right-2 w-8 h-8 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center text-black font-bold text-sm shadow-lg"
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{
            delay: 0.2 + index * 0.1,
            duration: 0.5,
            type: "spring",
          }}
        >
          {index + 1}
        </motion.div>
      </motion.div>

      <motion.div
        className="mt-4 text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 + index * 0.1, duration: 0.3 }}
      >
        <p className="text-xs sm:text-sm text-gray-300 mb-1 font-medium">
          {achievement}
        </p>
        <p
          className="text-base sm:text-lg font-bold font-bebas tracking-wider"
          style={{ color: "#00FFFC" }}
        >
          {name}
        </p>
      </motion.div>
    </motion.div>
  );
};

const Home = () => {
  const navigate = useNavigate();
  const [timers, setTimers] = useState([]);
  const [currentRaceIndex, setCurrentRaceIndex] = useState(0);
  const [players, setPlayers] = useState([]);
  const [loadingTimers, setLoadingTimers] = useState(true);
  const [loadingPlayers, setLoadingPlayers] = useState(true);
  const [isScrolling, setIsScrolling] = useState(false);

  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  const handleTouchStart = (e) =>
    (touchStartX.current = e.changedTouches[0].screenX);
  const handleTouchEnd = (e) => {
    touchEndX.current = e.changedTouches[0].screenX;
    handleSwipe();
  };

  const handleSwipe = () => {
    if (!timers.length || isScrolling) return;
    const diff = touchStartX.current - touchEndX.current;
    if (Math.abs(diff) > 50) diff > 0 ? nextRace() : prevRace();
  };

  const nextRace = () => {
    if (isScrolling || timers.length === 0) return;
    setIsScrolling(true);
    playTikSound();
    setCurrentRaceIndex((p) => (p + 1) % timers.length);
    setTimeout(() => setIsScrolling(false), 300);
  };

  const prevRace = () => {
    if (isScrolling || timers.length === 0) return;
    setIsScrolling(true);
    playTikSound();
    setCurrentRaceIndex((p) => (p === 0 ? timers.length - 1 : p - 1));
    setTimeout(() => setIsScrolling(false), 300);
  };

  const handlePlayerClick = (player) => {
    const playerId = player.player || player.playerDoc?._id;
    if (playerId) navigate(`/people/player/profile/${playerId}`);
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoadingTimers(true);
        const res = await raceAPI.getAllRaces();
        const allRaces = Array.isArray(res) ? res : res?.data ?? [];
        const now = new Date();
        
        console.log("all races", res);
        
        const upcomingRaces = allRaces.filter(race => {
          const streamStatus = race.liveCoverage?.streamStatus;
          
          let raceDateTime;
          if (race.scheduledDateTime) {
            raceDateTime = new Date(race.scheduledDateTime);
          } else {
            const datePart = race.date ? race.date.split("T")[0] : null;
            const timePart = race.startTime || "00:00";
            if (datePart) {
              raceDateTime = new Date(`${datePart}T${timePart}:00Z`);
            }
          }
          
          const isUpcoming = raceDateTime && raceDateTime >= now;
          const isValidStatus = streamStatus === "Schedule" || 
                               streamStatus === "Scheduled" || 
                               streamStatus === "Live" ||
                               streamStatus === "Upcoming";
          
          console.log("Race:", race.name, "DateTime:", raceDateTime, "Status:", streamStatus, "IsUpcoming:", isUpcoming, "IsValidStatus:", isValidStatus);
          
          return isUpcoming && isValidStatus;
        });

        const sortedUpcoming = upcomingRaces
          .sort((a, b) => {
            const dateA = a.scheduledDateTime ? new Date(a.scheduledDateTime) : new Date(`${a.date.split("T")[0]}T${a.startTime || "00:00"}:00Z`);
            const dateB = b.scheduledDateTime ? new Date(b.scheduledDateTime) : new Date(`${b.date.split("T")[0]}T${b.startTime || "00:00"}:00Z`);
            return dateA - dateB;
          })
          .slice(0, 5);

        console.log("Filtered upcoming races:", sortedUpcoming);

        if (mounted) setTimers(sortedUpcoming);
      } catch (err) {
        console.error("Failed load races:", err);
      } finally {
        if (mounted) setLoadingTimers(false);
      }
    })();
    return () => (mounted = false);
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoadingPlayers(true);
        const res = await standingsAPI.getTopPlayers(2);
        const data = Array.isArray(res) ? res : res?.data ?? [];
        if (mounted) setPlayers(data.slice(0, 2));
      } catch (err) {
        console.error("Failed load players:", err);
      } finally {
        if (mounted) setLoadingPlayers(false);
      }
    })();
    return () => (mounted = false);
  }, []);

  return (
    <>
      <NavBar />
      <main className="pt-18 bg-neutral-900 min-h-screen">
        <HeroSection />

        <div style={{ margin: 15 }}>
          <div className="flex flex-col lg:flex-row gap-6">
            <div className="flex-1">
              <motion.div
                className="p-4 sm:p-6 rounded-bl-3xl rounded-tr-3xl bg-neutral-800/60 backdrop-blur border border-white/30 shadow-md relative overflow-hidden mb-4"
                style={{ minHeight: "400px" }}
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-cyan-500/5 pointer-events-none" />

                <div className="flex flex-col h-full relative z-10">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-blue-400" />
                      <h3 className="text-lg font-bebas text-white tracking-wider font-bold">
                        Upcoming Races
                      </h3>
                    </div>

                    {timers.length > 1 && (
                      <div className="flex items-center gap-2">
                        <motion.button
                          onClick={prevRace}
                          disabled={isScrolling}
                          className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors disabled:opacity-50"
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                        >
                          <ChevronLeft className="w-4 h-4 text-white" />
                        </motion.button>
                        <motion.button
                          onClick={nextRace}
                          disabled={isScrolling}
                          className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors disabled:opacity-50"
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                        >
                          <ChevronRight className="w-4 h-4 text-white" />
                        </motion.button>
                      </div>
                    )}
                  </div>

                  <div
                    className="flex flex-col gap-6 mt-2 min-h-[200px] flex-1 justify-center items-center"
                    onTouchStart={handleTouchStart}
                    onTouchEnd={handleTouchEnd}
                  >
                    {loadingTimers ? (
                      <motion.div
                        className="text-gray-400 flex items-center justify-center h-full"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                      >
                        Loading timers…
                      </motion.div>
                    ) : timers.length === 0 ? (
                      <motion.div
                        className="flex flex-col items-center justify-center text-gray-400 h-full"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                      >
                        <motion.div
                          animate={{ y: [0, -10, 0] }}
                          transition={{
                            repeat: Infinity,
                            duration: 1.5,
                            ease: "easeInOut",
                          }}
                        >
                          <Flag className="w-12 h-12 text-blue-400 mb-3" />
                        </motion.div>
                        <p className="text-lg font-bebas tracking-wide text-center">
                          No upcoming races scheduled
                        </p>
                      </motion.div>
                    ) : (
                      <AnimatePresence mode="wait">
                        <div key={currentRaceIndex} className="py-2 w-full">
                          {(() => {
                            const race = timers[currentRaceIndex];
                            
                            let targetDate;
                            if (race.scheduledDateTime) {
                              targetDate = new Date(race.scheduledDateTime);
                            } else {
                              const datePart = race.date.split("T")[0];
                              const timePart = race.startTime || "00:00";
                              targetDate = new Date(`${datePart}T${timePart}:00Z`);
                            }

                            return (
                              <CountdownTimer
                                name={race.name || `Race ${currentRaceIndex + 1}`}
                                targetDate={targetDate}
                                raceIndex={currentRaceIndex}
                                totalRaces={timers.length}
                                onNavigate={() => navigate(`/racing/event/${race._id}`)}
                              />
                            );
                          })()}
                        </div>
                      </AnimatePresence>
                    )}
                  </div>

                  {timers.length > 1 && (
                    <div className="flex justify-center mt-4 gap-2">
                      {timers.map((_, index) => (
                        <motion.button
                          key={index}
                          onClick={() => {
                            if (!isScrolling) {
                              setIsScrolling(true);
                              playTikSound();
                              setCurrentRaceIndex(index);
                              setTimeout(() => setIsScrolling(false), 300);
                            }
                          }}
                          className={`w-2 h-2 rounded-full transition-colors ${
                            index === currentRaceIndex
                              ? "bg-[#00FFFC]"
                              : "bg-white/30"
                          }`}
                          whileHover={{ scale: 1.2 }}
                          whileTap={{ scale: 0.8 }}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            </div>

            <div className="flex-1">
              <motion.div
                className="p-4 sm:p-6 rounded-br-3xl rounded-tl-3xl bg-neutral-800/60 backdrop-blur border border-white/30 shadow-md relative overflow-hidden mb-4"
                style={{ minHeight: "400px" }}
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/5 to-orange-500/5 pointer-events-none" />

                <div className="flex flex-col h-full relative z-10">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-2">
                      <Clock className="w-5 h-5 text-yellow-400" />
                      <h3 className="text-lg font-bebas text-white tracking-wider font-bold">
                        Top Players
                      </h3>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-6 items-center justify-center flex-1">
                    {loadingPlayers ? (
                      <motion.div
                        className="text-gray-400"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                      >
                        Loading players…
                      </motion.div>
                    ) : players.length === 0 ? (
                      <div className="text-gray-400">No players found</div>
                    ) : (
                      players.map((player, index) => (
                        <PlayerCard
                          key={player.player || index}
                          player={player}
                          index={index}
                          onClick={() => handlePlayerClick(player)}
                        />
                      ))
                    )}
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>

        <div className="felx flex-col lg:flex-row gap-6" style={{ margin: 15 }}>
          <LatestRaceResult />
        </div>
        <div className="flex flex-col lg:flex-row gap-6" style={{ margin: 15 }}>
          <LatestNews />
        </div>
        <div>
          <ContactMedia />
        </div>
        <div className="h-0.5"></div>
      </main>
      <Footer />
    </>
  );
};

export default Home;