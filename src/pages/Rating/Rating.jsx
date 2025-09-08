import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, Trophy, Users, Award } from "lucide-react";
import Header from "../../components/layout/Header";
import NavBar from "../../components/layout/NavBar";
import Footer from "../../components/layout/Footer";
import PlayerRating from "./PlayerRating";
import EventRating from "./EventRating";
import TeamsRating from "./TeamsRating";
import RatingHeaderImage from "../../assets/images/StandingHeader.jpg";
import { playersAPI, teamsAPI, raceAPI } from "../../utils/api";

const Rating = () => {
  const [activeSection, setActiveSection] = useState("players");
  const [stats, setStats] = useState({
    totalRatings: 0,
    totalPlayers: 0,
    totalTeams: 0,
    totalRaces: 0,
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const playersRes = await playersAPI.getPublicPlayers({ limit: 10000 });
      const teamsRes = await teamsAPI.getPublicTeams({ limit: 10000 });
      const racesRes = await raceAPI.getAllRaces();

      const playersList = Array.isArray(playersRes)
        ? playersRes
        : playersRes.data || playersRes.players || [];
      const teamsList = Array.isArray(teamsRes)
        ? teamsRes
        : teamsRes.data || teamsRes.teams || [];
      const racesList = Array.isArray(racesRes)
        ? racesRes
        : racesRes.data || racesRes.races || [];

      const totalPlayers = playersList.length;
      const totalTeams = teamsList.length;
      const totalRaces = racesList.length;

      const playersRatings = playersList.reduce(
        (s, p) => s + (p.ratingSummary?.ratingCount || 0),
        0
      );
      const teamsRatings = teamsList.reduce(
        (s, t) => s + (t.ratingSummary?.ratingCount || 0),
        0
      );
      const racesRatings = racesList.reduce(
        (s, r) => s + (r.ratingSummary?.ratingCount || 0),
        0
      );

      const totalRatings = playersRatings + teamsRatings + racesRatings;

      setStats({
        totalRatings,
        totalPlayers,
        totalTeams,
        totalRaces,
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  const sections = [
    {
      id: "players",
      title: "Drivers & Riders",
      icon: Users,
      count: stats.totalPlayers,
      description: "Rate your favorite racers",
    },
    {
      id: "races",
      title: "Race Events",
      icon: Trophy,
      count: stats.totalRaces,
      description: "Rate exciting race events",
    },
    {
      id: "teams",
      title: "Racing Teams",
      icon: Award,
      count: stats.totalTeams,
      description: "Rate the best teams",
    },
  ];

  const renderActiveSection = () => {
    switch (activeSection) {
      case "players":
        return <PlayerRating />;
      case "races":
        return <EventRating />;
      case "teams":
        return <TeamsRating />;
      default:
        return <PlayerRating />;
    }
  };

  return (
    <>
      <NavBar />
      <div className="min-h-screen mt-18 bg-neutral-900">
        {/* Header Section */}
        <Header
          backgroundImage={RatingHeaderImage}
          title="Rate the Track, Cheer the Champions!"
          subtitle="Your voice shapes the racing legacy of Sri Lankan motorsports"
        />

        {/* Welcome Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-3xl p-8 shadow-lg border border-blue-200 dark:border-blue-800">
              <div className="flex items-center justify-center mb-6">
                <Star className="w-8 h-8 text-yellow-500 mr-3" />
                <h2 className="text-3xl font-bebas tracking-wider font-bold text-gray-900 dark:text-white">
                  Fan Rating Hub
                </h2>
              </div>

              <p className="text-lg font-montserrat text-gray-700 dark:text-gray-300 max-w-4xl mx-auto leading-relaxed">
                Welcome to the SLRH Fan Rating Hub — where your voice shapes the
                racing world! Rate your favorite drivers, teams, and races based
                on skill, performance, and excitement. Your ratings will
                contribute to the Fan Favorites leaderboard and help promote the
                best of Sri Lankan motorsport.
              </p>

              {/* Stats Row */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-8">
                <div className="text-center">
                  <div className="text-3xl font-bold font-bebas tracking-wider text-blue-600 dark:text-blue-400">
                    {stats.totalRatings.toLocaleString()}
                  </div>
                  <div className="text-sm font-roboto text-gray-600 dark:text-gray-400">
                    Total Ratings
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold font-bebas tracking-wider text-green-600 dark:text-green-400">
                    {stats.totalPlayers}
                  </div>
                  <div className="text-sm font-roboto text-gray-600 dark:text-gray-400">
                    Racers
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold font-bebas tracking-wider text-purple-600 dark:text-purple-400">
                    {stats.totalTeams}
                  </div>
                  <div className="text-sm font-roboto text-gray-600 dark:text-gray-400">
                    Teams
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold font-bebas tracking-wider text-yellow-600 dark:text-yellow-400">
                    {stats.totalRaces}
                  </div>
                  <div className="text-sm font-roboto text-gray-600 dark:text-gray-400">
                    Races
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        {/* Navigation Tabs */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="bg-white dark:bg-neutral-800 rounded-2xl p-6 shadow-xl border border-gray-200 dark:border-neutral-700"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {sections.map((section, index) => {
                const IconComponent = section.icon;
                return (
                  <motion.button
                    key={section.id}
                    onClick={() => setActiveSection(section.id)}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className={`relative p-6 rounded-xl transition-all duration-300 ${
                      activeSection === section.id
                        ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg"
                        : "bg-gray-50 dark:bg-neutral-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-neutral-600"
                    }`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.1 * index }}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <IconComponent className="w-8 h-8" />
                      <div className="text-2xl font-bebas tracking-wider font-bold">
                        {section.count}
                      </div>
                    </div>
                    <h3 className="text-lg font-bebas tracking-wider font-bold mb-1">
                      {section.title}
                    </h3>
                    <p className="text-sm font-roboto opacity-80">
                      {section.description}
                    </p>

                    {activeSection === section.id && (
                      <motion.div
                        layoutId="activeTab"
                        className="absolute inset-0 rounded-xl border-2 border-white/30"
                        initial={false}
                        transition={{
                          type: "spring",
                          bounce: 0.2,
                          duration: 0.6,
                        }}
                      />
                    )}
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        </section>

        {/* Active Section Content */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 pb-12">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSection}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.4 }}
            >
              {renderActiveSection()}
            </motion.div>
          </AnimatePresence>
        </section>
      </div>
      <Footer />
    </>
  );
};

export default Rating;
