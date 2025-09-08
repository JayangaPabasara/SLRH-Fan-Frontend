import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, useInView, useAnimation } from "framer-motion";
import { Crown, Trophy, Calendar, MapPin, ArrowRight } from "lucide-react";
import { raceAPI } from "../../utils/api";
import api from "../../utils/api";

const LatestRaceResult = () => {
  const navigate = useNavigate();
  const [latestRaces, setLatestRaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [animationReady, setAnimationReady] = useState(false);

  // Animation controls 
  const containerRef = useRef(null);
  const isInView = useInView(containerRef, { 
    once: false,
    margin: "-50px",
    amount: 0.1 
  });
  const controls = useAnimation();

  // Force animation start after data loads
  useEffect(() => {
    if (!loading && latestRaces.length > 0) {
      setAnimationReady(true);
      controls.start("visible");
    }
  }, [loading, latestRaces, controls]);

  // Backup animation trigger
  useEffect(() => {
    if (isInView && animationReady) {
      controls.start("visible");
    }
  }, [isInView, animationReady, controls]);

  // Emergency fallback 
  useEffect(() => {
    const emergencyTimer = setTimeout(() => {
      if (!loading) {
        controls.start("visible");
      }
    }, 3000);

    return () => clearTimeout(emergencyTimer);
  }, [controls, loading]);

  useEffect(() => {
    const fetchLatestRaceResults = async () => {
      try {
        setLoading(true);
        const response = await raceAPI.getAllRaces();
        const allRaces = Array.isArray(response)
          ? response
          : response?.data ?? [];

        const now = new Date();
        const completedRaces = allRaces
          .filter((race) => new Date(race.date) < now)
          .sort((a, b) => new Date(b.date) - new Date(a.date))
          .slice(0, 3);

        const racesWithResults = await Promise.all(
          completedRaces.map(async (race) => {
            try {
              const resultsResponse = await api.get(
                `/race-results/fetch-public-race-result/${race._id}`
              );
              const results = resultsResponse.data?.data || [];
              return {
                ...race,
                results: results.slice(0, 3),
                hasResults: results.length > 0,
              };
            } catch (err) {
              console.error(
                `Failed to fetch results for race ${race._id}:`,
                err
              );
              return {
                ...race,
                results: [],
                hasResults: false,
              };
            }
          })
        );

        setLatestRaces(racesWithResults);
      } catch (err) {
        console.error("Failed to fetch latest race results:", err);
        setError("Failed to load race results");
      } finally {
        setLoading(false);
      }
    };

    fetchLatestRaceResults();
  }, []);

  const handleRaceClick = (race) => {
    navigate(`/racing/result/past-race-archive/${race._id}`);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getPositionColor = (position) => {
    switch (position) {
      case 1:
        return "text-yellow-400";
      case 2:
        return "text-gray-300";
      case 3:
        return "text-amber-700";
      default:
        return "text-gray-500";
    }
  };

  const getPositionIcon = (position) => {
    if (position <= 3) {
      return (
        <Trophy
          className={`w-5 h-5 drop-shadow-md ${getPositionColor(position)}`}
        />
      );
    }
    return (
      <span className="w-4 h-4 flex items-center justify-center text-xs font-bold text-gray-500">
        {position}
      </span>
    );
  };

  const containerVariants = {
    hidden: { 
      opacity: 0,
      y: 20
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        ease: "easeOut",
        staggerChildren: 0.15,
        delayChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { 
      opacity: 0,
      y: 30,
      scale: 0.95
    },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.5,
        ease: "easeOut"
      }
    }
  };

  // Simple result variants
  const resultVariants = {
    hidden: { 
      opacity: 0,
      x: -10
    },
    visible: {
      opacity: 1,
      x: 0,
      transition: {
        duration: 0.3,
        ease: "easeOut"
      }
    }
  };

  if (loading) {
    return (
      <motion.div
        className="p-4 sm:p-6 rounded-br-3xl rounded-tl-3xl bg-neutral-800/60 backdrop-blur border border-white/30 shadow-md relative overflow-hidden mb-4"
        style={{ minHeight: "400px" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <div className="flex items-center justify-center h-full">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-8 h-8 border-2 border-[#00FFFC] border-t-transparent rounded-full"
          />
        </div>
      </motion.div>
    );
  }

  if (error || latestRaces.length === 0) {
    return (
      <motion.div
        className="p-4 sm:p-6 rounded-br-3xl rounded-tl-3xl bg-neutral-800/60 backdrop-blur border border-white/30 shadow-md relative overflow-hidden mb-4"
        style={{ minHeight: "400px" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <div className="flex flex-col items-center justify-center h-full text-gray-400">
          <Trophy className="w-12 h-12 mb-2" />
          <p>{error || "No race results available"}</p>
        </div>
      </motion.div>
    );
  }

  return (
    <div>
      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 opacity-100">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-orange-400" />
            <h3 className="text-2xl font-bebas text-white tracking-wider font-bold">
              Latest Race Results
            </h3>
          </div>
          <motion.button
            onClick={() => navigate("/racing/result")}
            className="text-[#00FFFC] font-bebas text-sm hover:text-[#00FFFC]/80 transition-colors flex items-center gap-1"
            whileHover={{ x: 3 }}
            transition={{ duration: 0.2 }}
          >
            View All
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        </div>

        {/* Race Results Container */}
        <motion.div
          ref={containerRef}
          className="flex flex-col lg:flex-row gap-6 w-full"
          variants={containerVariants}
          initial="hidden"
          animate={controls}
          style={{ 
            minOpacity: 0.9 
          }}
        >
          {latestRaces.map((race, index) => (
            <motion.div
              key={race._id}
              variants={itemVariants}
              onClick={() => handleRaceClick(race)}
              className="group cursor-pointer flex-1"
              whileHover={{ 
                scale: 1.01,
                transition: { duration: 0.2 }
              }}
              whileTap={{ 
                scale: 0.98,
                transition: { duration: 0.1 }
              }}
              style={{ 
                minOpacity: 0.9 
              }}
            >
              {/* Race Banner */}
              <div className="relative h-32 sm:h-40 mb-5 rounded-2xl overflow-hidden">
                <div
                  className="absolute inset-0 bg-cover bg-center"
                  style={{
                    backgroundImage: race.banner
                      ? `url(${race.banner})`
                      : "linear-gradient(135deg, rgba(234, 88, 12, 0.8), rgba(220, 38, 38, 0.8))",
                  }}
                >
                  <div className="absolute inset-0 bg-black/40" />

                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <h4 className="text-white font-bold font-bebas tracking-wider text-lg sm:text-xl mb-1 group-hover:text-[#00FFFC] transition-colors">
                      {race.name}
                    </h4>

                    <div className="flex items-center font-montserrat gap-4 text-sm sm:text-base text-gray-200">
                      <div className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        {race.location}
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {formatDate(race.date)}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Top 3 Results */}
              {race.hasResults ? (
                <div className="space-y-3">
                  <h5 className="text-base font-roboto font-semibold text-gray-300 mb-3">
                    Top 3 Finishers
                  </h5>
                  <div className="space-y-2">
                    {race.results.map((result, resultIndex) => (
                      <motion.div
                        key={result._id || resultIndex}
                        className="flex items-center font-montserrat gap-4 p-3 rounded-lg bg-white/5 hover:bg-white/10 cursor-pointer transition-colors"
                        variants={resultVariants}
                        initial="hidden"
                        animate="visible"
                        transition={{ 
                          delay: resultIndex * 0.1,
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/people/player/profile/${result.player?._id}`);
                        }}
                      >
                        {/* Position */}
                        <div className="flex items-center justify-center w-10 h-10 flex-shrink-0">
                          {getPositionIcon(result.finishingPosition)}
                        </div>

                        {/* Player Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-3">
                            {result.player?.profilePicture && (
                              <img
                                src={result.player.profilePicture}
                                alt={result.playerName}
                                className="w-8 h-8 rounded-full object-cover border border-white/20 flex-shrink-0"
                              />
                            )}
                            <span className="text-white text-base font-medium truncate">
                              {result.playerName}
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-gray-400 py-6">
                  <Trophy className="w-12 h-12" />
                  <p>No race results available</p>
                </div>
              )}
            </motion.div>
          ))}
        </motion.div>
      </div>
    </div>
  );
};

export default LatestRaceResult;