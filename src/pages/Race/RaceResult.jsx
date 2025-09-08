import React, { useEffect, useState, useRef } from "react";
import NavBar from "../../components/layout/NavBar";
import Footer from "../../components/layout/Footer";
import Header from "../../components/layout/Header";
import { raceAPI, raceResultAPI } from "../../utils/api";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Calendar,
  Trophy,
  Timer,
  Award,
  Activity,
  X,
} from "lucide-react";
import HeaderImage from "../../assets/images/raceScheduleHeader.jpg";
import ResultCard from "../../components/common/ResultCard";
import { useNavigate } from "react-router-dom";

const RaceResult = () => {
  const [races, setRaces] = useState([]);
  const [currentRaceIndex, setCurrentRaceIndex] = useState(0);
  const [isScrolling, setIsScrolling] = useState(false);
  const [loading, setLoading] = useState(true);
  const [swipeDirection, setSwipeDirection] = useState("next");

  const navigate = useNavigate();

  const [raceResultsMap, setRaceResultsMap] = useState({});

  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  useEffect(() => {
    const fetchRaces = async () => {
      try {
        const data = await raceAPI.getAllRaces();
        const racesData = data.data || [];
        setRaces(racesData);

        // Fetch results for all races
        const resultsPromises = racesData.map((race) =>
          raceResultAPI.getResultsByRaceId(race._id)
        );
        const resultsData = await Promise.all(resultsPromises);

        const map = {};
        resultsData.forEach((res, idx) => {
          map[racesData[idx]._id] = res.data || [];
        });
        setRaceResultsMap(map);
      } catch (err) {
        console.error("Error fetching races or results:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchRaces();
  }, []);

  const prevRace = () => {
    if (races.length > 1 && !isScrolling) {
      setSwipeDirection("prev");
      setIsScrolling(true);
      setCurrentRaceIndex((prev) => (prev - 1 + races.length) % races.length);
      setTimeout(() => setIsScrolling(false), 300);
    }
  };

  const nextRace = () => {
    if (races.length > 1 && !isScrolling) {
      setSwipeDirection("next");
      setIsScrolling(true);
      setCurrentRaceIndex((prev) => (prev + 1) % races.length);
      setTimeout(() => setIsScrolling(false), 300);
    }
  };

  const handleTouchStart = (e) => {
    touchStartX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    touchEndX.current = e.changedTouches[0].clientX;
    handleSwipe();
  };

  const handleSwipe = () => {
    if (!races.length || isScrolling) return;
    const swipeThreshold = 50;
    const diff = touchStartX.current - touchEndX.current;
    if (Math.abs(diff) > swipeThreshold) {
      diff > 0 ? nextRace() : prevRace();
    }
  };

  const handleCardClick = () => {
    if (!currentRace?._id) return;
    navigate(`/racing/result/past-race-archive/${currentRace._id}`);
  };

  // Get results for the current race
  const currentRace = races[currentRaceIndex];
  const currentRaceResults = raceResultsMap[currentRace?._id] || [];

  // Compute Winner and Fastest Lap
  const winner = currentRaceResults.find((r) => r.finishingPosition === 1);
  const fastestLap = currentRaceResults.reduce(
    (fast, r) =>
      !r.bestLapTime
        ? fast
        : !fast || r.bestLapTime < fast.bestLapTime
        ? r
        : fast,
    null
  );

  const [selectedRace, setSelectedRace] = useState(null);

  const openRaceResults = (race) => {
    setSelectedRace(race);
  };

  const closeModal = () => {
    setSelectedRace(null);
  };

  return (
    <>
      <NavBar />
      <main className="mt-18 bg-neutral-900 min-h-screen">
        <Header
          backgroundImage={HeaderImage}
          title="Latest Race Results & Highlights"
          subtitle="Explore final results from recent races across Sri Lanka, including timings, positions, and point tables."
        />

        {/* Race Summary Section */}
        <section className="w-full px-6 lg:px-19 py-12">
          <div
            className="flex flex-col lg:flex-row gap-8 items-start cursor-pointer"
            onClick={handleCardClick}
          >
            {/* Left Paragraph */}
            <div className="flex-1 text-gray-300 font-montserrat leading-relaxed">
              <div className="flex items-center gap-2 mb-4">
                <Award className="w-6 h-6 -mt-5 text-orange-500" />
                <h2 className="text-2xl font-bold mb-4 font-bebas tracking-wider text-white">
                  Past Race Achievements
                </h2>
              </div>

              <p>
                Relive the highlights of Sri Lanka’s most thrilling races. This
                section showcases key victories, record-breaking performances,
                and unforgettable moments from recent events across all
                categories and circuits.
              </p>
            </div>

            {/* Right Swipeable Summary */}
            <div className="flex-1 flex justify-center">
              <motion.div
                className="w-full max-w-md p-6 rounded-2xl bg-blue-400/10 backdrop-blur border border-white/20 shadow-md relative overflow-hidden text-left"
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                onTouchStart={(e) => e.stopPropagation() || handleTouchStart(e)}
                onTouchEnd={(e) => e.stopPropagation() || handleTouchEnd(e)}
              >
                {loading ? (
                  <p className="text-center text-gray-400">Loading races...</p>
                ) : races.length === 0 ? (
                  <p className="text-center text-gray-400">
                    No race data available.
                  </p>
                ) : (
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentRaceIndex}
                      initial={{
                        opacity: 0,
                        x: swipeDirection === "next" ? 100 : -100,
                      }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{
                        opacity: 0,
                        x: swipeDirection === "next" ? -100 : 100,
                      }}
                      transition={{ duration: 0.3 }}
                      className="space-y-3"
                    >
                      <h3 className="text-xl font-bold text-white font-bebas tracking-wider text-center">
                        {currentRace?.name}
                      </h3>
                      <p className="flex items-center gap-2 text-gray-300">
                        <Trophy className="w-5 h-5 text-yellow-400" />
                        Winner:{" "}
                        {winner?.player?.name || winner?.playerName || "N/A"}
                      </p>
                      <p className="flex items-center gap-2 text-gray-300">
                        <Timer className="w-5 h-5 text-cyan-400" />
                        Fastest Lap: {fastestLap?.bestLapTime || "N/A"}
                      </p>
                      <p className="flex items-center gap-2 text-gray-300">
                        <Calendar className="w-5 h-5 text-blue-400" />
                        {currentRace?.trackName || "N/A"}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                )}

                {/* Navigation */}
                {races.length > 1 && (
                  <div className="flex justify-between mt-4">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        prevRace();
                      }}
                      className="p-2 rounded-full bg-white/10 hover:bg-white/20"
                    >
                      <ChevronLeft className="w-5 h-5 text-white" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        nextRace();
                      }}
                      className="p-2 rounded-full bg-white/10 hover:bg-white/20"
                    >
                      <ChevronRight className="w-5 h-5 text-white" />
                    </button>
                  </div>
                )}
              </motion.div>
            </div>
          </div>
        </section>

        {/* All Held Races */}
        <section className="w-full px-6 lg:px-19 py-8">
          <div className="flex items-center gap-3 mb-4">
            <Activity className="w-6 h-6 -mt-5 text-purple-500" />
            <h2 className="text-2xl font-bebas tracking-wider text-white mb-6">
              All Race Results
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {races.map((race, i) => (
              <ResultCard
                key={race._id}
                race={race}
                index={i}
                onClick={openRaceResults}
              />
            ))}
          </div>
        </section>

        {/* Modal for Race Results */}
        <AnimatePresence>
          {selectedRace && (
            <motion.div
              className="fixed inset-0 bg-black/70 backdrop-blur flex items-center justify-center z-50 p-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                className="bg-white/10 rounded-2xl max-w-3xl w-full p-6 overflow-y-auto max-h-[80vh]"
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.9 }}
              >
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-bold font-bebas tracking-wider text-white">
                    {selectedRace.name} - Results
                  </h3>
                  <button
                    onClick={closeModal}
                    className="text-white cursor-pointer hover:text-red-500"
                  >
                    <X />
                  </button>
                </div>

                {loading ? (
                  <p className="text-gray-400">Loading results...</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full text-sm text-gray-300">
                      <thead className="bg-neutral-800 font-bebas tracking-wider text-gray-200">
                        <tr>
                          <th className="p-2">Start Pos</th>
                          <th className="p-2">Finish Pos</th>
                          <th className="p-2">Driver</th>
                          <th className="p-2">Team</th>
                          <th className="p-2">Total Time</th>
                          <th className="p-2">Best Lap</th>
                        </tr>
                      </thead>
                      <tbody className="font-montserrat">
                        {(raceResultsMap[selectedRace._id] || []).map((res) => (
                          <tr
                            key={res._id}
                            className="border-b border-neutral-700"
                          >
                            <td className="p-2 text-center">
                              {res.startingPosition}
                            </td>
                            <td className="p-2 text-center">
                              {res.finishingPosition}
                            </td>
                            <td className="p-2">
                              {res.player?.name || res.playerName}
                            </td>
                            <td className="p-2">
                              {res.player?.teamName || "N/A"}
                            </td>
                            <td className="p-2">{res.totalTime}</td>
                            <td className="p-2">{res.bestLapTime}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
      <Footer />
    </>
  );
};

export default RaceResult;
