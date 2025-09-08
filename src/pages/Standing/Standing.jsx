import React, { useEffect, useState } from "react";
import NavBar from "../../components/layout/NavBar";
import Footer from "../../components/layout/Footer";
import Header from "../../components/layout/Header";
import { standingsAPI } from "../../utils/api";
import { ChevronDown, Filter, X, Search } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import HeaderImage from "../../assets/images/StandingHeader.jpg";
import { Crown } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Standing = () => {
  const [standings, setStandings] = useState([]);
  const [filters, setFilters] = useState({ team: "" });
  const [search, setSearch] = useState("");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchStandings = async () => {
      try {
        const response = await standingsAPI.getAllPlayers();
        const sorted = (response.data || [])
          .sort((a, b) => b.points - a.points)
          .map((player, idx) => ({
            ...player,
            rank: idx + 1,
          }));
        setStandings(sorted);
      } catch (error) {
        console.error("Error fetching standings:", error);
      }
    };
    fetchStandings();
  }, []);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const filteredStandings = standings.filter((s) => {
    const player = s.playerDoc || {};
    const matchesTeam = !filters.team || player.teamName === filters.team;
    const matchesSearch =
      player.name?.toLowerCase().includes(search.toLowerCase()) ||
      s.playerName?.toLowerCase().includes(search.toLowerCase());
    return matchesTeam && matchesSearch;
  });

  const getRankStyle = (rank) => {
    switch (rank) {
      case 1:
        return "bg-gradient-to-r from-yellow-400 to-black border border-yellow-400";
      case 2:
        return "bg-neutral-800/50 hover:bg-neutral-700/50";
      case 3:
        return "bg-neutral-800/40 hover:bg-neutral-700/50";
      default:
        return "bg-neutral-800/50 hover:bg-neutral-700/50";
    }
  };

  const getRankIcon = (rank) => {
    if (rank === 1)
      return (
        <Crown className="absolute -top-2 left-1/2 -translate-x-1/2 text-yellow-400 w-5 h-5 drop-shadow-lg" />
      );
    return null;
  };

  return (
    <>
      <NavBar />

      <div className="mt-18">
        {/* Header */}
        <Header
          title="Championship Standings – 2025 Season"
          subtitle="Best riders and drivers in 2025"
          backgroundImage={HeaderImage}
        />

        {/* Standings */}
        <div className="bg-gradient-to-b from-neutral-900 via-neutral-950 to-black py-12 px-4 sm:px-12">
          <div className="max-w-7xl mx-auto">
            {/* Filter + Search */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <div className="relative w-full sm:w-1/2">
                <Search className="absolute left-3 top-2.5 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search driver..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 rounded-lg bg-neutral-800 text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 outline-none shadow-inner transition"
                />
              </div>

              <button
                onClick={() => setIsFilterOpen(true)}
                className="sm:hidden flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-md transition"
              >
                <Filter className="w-5 h-5" />
                Filters
              </button>

              <div className="hidden sm:block relative w-56">
                <select
                  className="w-full p-2 rounded-lg bg-neutral-800 text-white appearance-none shadow-md"
                  value={filters.team}
                  onChange={(e) => handleFilterChange("team", e.target.value)}
                >
                  <option value="">All Teams</option>
                  {[
                    ...new Set(standings.map((s) => s.playerDoc?.teamName)),
                  ].map(
                    (team) =>
                      team && (
                        <option key={team} value={team}>
                          {team}
                        </option>
                      )
                  )}
                </select>
                <ChevronDown className="absolute right-2 top-3 text-white w-5 h-5 pointer-events-none" />
              </div>
            </div>

            {/* Mobile Filter Modal */}
            <AnimatePresence>
              {isFilterOpen && (
                <motion.div
                  className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <motion.div
                    className="bg-neutral-900/80 backdrop-blur-lg rounded-2xl shadow-xl p-6 w-full max-w-sm relative"
                    initial={{ y: 100, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 100, opacity: 0 }}
                  >
                    <button
                      onClick={() => setIsFilterOpen(false)}
                      className="absolute top-3 right-3 text-gray-300 hover:text-white"
                    >
                      <X className="w-6 h-6" />
                    </button>

                    <h2 className="text-white font-bold text-lg mb-4 flex items-center gap-2">
                      <Filter className="w-5 h-5" /> Filter Options
                    </h2>

                    <div className="relative">
                      <select
                        className="w-full p-2 rounded bg-neutral-700 text-white appearance-none"
                        value={filters.team}
                        onChange={(e) =>
                          handleFilterChange("team", e.target.value)
                        }
                      >
                        <option value="">All Teams</option>
                        {[
                          ...new Set(
                            standings.map((s) => s.playerDoc?.teamName)
                          ),
                        ].map(
                          (team) =>
                            team && (
                              <option key={team} value={team}>
                                {team}
                              </option>
                            )
                        )}
                      </select>
                      <ChevronDown className="absolute right-2 top-2 text-white w-5 h-5 pointer-events-none" />
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Table */}
            <motion.div
              className="bg-neutral-800/90 backdrop-blur-sm rounded-xl shadow-lg overflow-x-auto border border-neutral-700"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <table className="w-full text-left text-white">
                <thead className="bg-neutral-700/70">
                  <tr>
                    <th className="px-4 py-3 text-left">Rank</th>
                    <th className="px-4 py-3 text-left">Driver</th>
                    <th className="px-4 py-3 text-left">Team</th>
                    <th className="px-4 py-3 text-left">Points</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStandings.length > 0 ? (
                    filteredStandings.map((s, idx) => {
                      const player = s.playerDoc || {};
                      const rank = s.rank;
                      return (
                        <motion.tr
                          key={s.player}
                          className={`border-t border-neutral-700 transition cursor-pointer hover:bg-neutral-700/70 ${getRankStyle(
                            rank
                          )}`}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          onClick={() =>
                            navigate(`/people/player/profile/${player._id}`)
                          }
                        >
                          <td className="px-4 py-3 relative text-center font-bold">
                            {rank}
                            {getRankIcon(rank)}
                          </td>
                          <td className="px-4 py-3 flex items-center gap-2">
                            {player.profilePicture && (
                              <img
                                src={player.profilePicture}
                                alt={player.name}
                                className="w-9 h-9 rounded-full object-cover shadow-md"
                              />
                            )}
                            <span className="font-medium">
                              {player.name || s.playerName}
                            </span>
                          </td>
                          <td className="px-4 py-3">{player.teamName}</td>
                          <td className="px-4 py-3 font-bold text-blue-400">
                            {s.points}
                          </td>
                        </motion.tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td
                        colSpan="4"
                        className="text-center px-4 py-6 text-gray-400"
                      >
                        No standings available.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </motion.div>
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
};

export default Standing;
