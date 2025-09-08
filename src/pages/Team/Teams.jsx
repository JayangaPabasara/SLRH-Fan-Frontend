import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Search, Star, Trophy, Users, Filter, StarIcon } from "lucide-react";
import NavBar from "../../components/layout/NavBar";
import Footer from "../../components/layout/Footer";
import Header from "../../components/layout/Header";
import { teamsAPI } from "../../utils/api";
import racingScheduleHeader from "../../assets/images/racingScheduleHeader.jpg";
import RatingModal from "../../components/common/RatingModal";
import { toast } from "react-toastify";

const Teams = () => {
  const navigate = useNavigate();
  const [teams, setTeams] = useState([]);
  const [filteredTeams, setFilteredTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [categories, setCategories] = useState([]);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [error, setError] = useState(null);
  const [ratingLoading, setRatingLoading] = useState(false);

  // Fetch teams and categories
  useEffect(() => {
    fetchTeams();
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await teamsAPI.getPublicFilters();
      if (response.success) {
        setCategories(response.data.categories || []);
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  const fetchTeams = async (search = "", category = "") => {
    try {
      setLoading(true);
      setError(null);

      const response = await teamsAPI.getPublicTeams({
        search: search.trim(),
        category: category,
        limit: 100,
        sort: "name",
      });

      if (response.success) {
        setTeams(response.data || []);
        setFilteredTeams(response.data || []);
      } else {
        setError("Failed to fetch teams");
      }
    } catch (error) {
      console.error("Error fetching teams:", error);
      setError("Error loading teams. Please try again.");
      setTeams([]);
      setFilteredTeams([]);
    } finally {
      setLoading(false);
    }
  };

  // Filter teams
  const handleSearchChange = async (value) => {
    setSearchTerm(value);
    await fetchTeams(value, selectedCategory);
  };

  const handleCategoryChange = async (value) => {
    setSelectedCategory(value);
    await fetchTeams(searchTerm, value);
  };

  const handleClearFilters = async () => {
    setSearchTerm("");
    setSelectedCategory("");
    await fetchTeams("", "");
  };

  // Calculate average rating
  const calculateAverageRating = (ratings) => {
    if (!ratings || ratings.length === 0) return 0;
    const sum = ratings.reduce((acc, r) => acc + r.rating, 0);
    return (sum / ratings.length).toFixed(1);
  };

  // Handle rating submission
  const handleRatingSubmit = async ({ rating, comment }) => {
    try {
      if (!selectedTeam || rating === 0) return;

      setRatingLoading(true);
      await teamsAPI.addTeamRating(selectedTeam._id, { rating, comment });

      setShowRatingModal(false);
      setRating(5);
      setComment("");
      setSelectedTeam(null);

      await fetchTeams(searchTerm, selectedCategory); 
      toast.success("Thank you for your valuable rating.")
    } catch (error) {
      console.error("Error submitting rating:", error);
      setError("Failed to submit rating. Please try again.");
    } finally {
      setRatingLoading(false);
    }
  };

  const extractChampionshipYears = (achievements) => {
    if (!achievements || achievements.length === 0) return [];
    return achievements
      .filter((achievement) => achievement.toLowerCase().includes("champion"))
      .map((achievement) => {
        const yearMatch = achievement.match(/\b(19|20)\d{2}\b/);
        return yearMatch ? yearMatch[0] : null;
      })
      .filter(Boolean);
  };

  const handleTeamClick = (teamId) => {
    navigate(`/people/team/profile/${teamId}`);
  };

  // TeamCard
  const TeamCard = ({ team }) => {
    const avgRating = calculateAverageRating(team.fanRatings);
    const championshipYears = extractChampionshipYears(team.bestAchievements);

    return (
      <motion.div
        className="group relative bg-blue-500/10 border border-white/20 rounded-xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-300 cursor-pointer"
        whileHover={{ y: -8, scale: 1.02 }}
        onClick={() => handleTeamClick(team._id)}
      >
        {/* Banner */}
        <div className="relative h-48 overflow-hidden">
          {team.bannerPoster ? (
            <img
              src={team.bannerPoster}
              alt={team.teamName}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-gray-700 to-gray-900" />
          )}
          <div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition-colors duration-300" />

          {/* Championship Badges */}
          {championshipYears.length > 0 && (
            <div className="absolute top-4 right-4 flex flex-wrap gap-2">
              {championshipYears.slice(0, 2).map((year) => (
                <div
                  key={year}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-3 py-1 rounded-full text-xs font-roboto font-bold shadow-lg flex items-center"
                >
                  <Trophy className="inline w-3 h-3 mr-1" />
                  Champions {year}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Card Content */}
        <div className="p-6">
          <div className="flex items-center mb-4">
            {team.teamLogo ? (
              <img
                src={team.teamLogo}
                alt={`${team.teamName} logo`}
                className="w-12 h-12 rounded-full object-cover border-2 border-[#00FFFC] mr-4"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-gray-600 border-2 border-[#00FFFC] mr-4 flex items-center justify-center">
                <Users className="w-6 h-6 text-[#00FFFC]" />
              </div>
            )}
            <div>
              <h3 className="font-bebas text-xl tracking-wider text-white group-hover:text-[#00FFFC] transition-colors duration-300">
                {team.teamName}
              </h3>
              {team.raceCategories?.length > 0 && (
                <p className="font-roboto text-sm text-gray-400">
                  {team.raceCategories.slice(0, 2).join(", ")}
                  {team.raceCategories.length > 2 &&
                    ` +${team.raceCategories.length - 2} more`}
                </p>
              )}
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div className="text-center">
              <div className="font-bebas text-2xl text-[#00FFFC]">
                {team.numberOfTrofie || 0}
              </div>
              <div className="font-roboto text-xs text-gray-400">Trophies</div>
            </div>
            <div className="text-center">
              <div className="font-bebas text-2xl text-[#00FFFC]">
                {team.numberOfFirstPlaces || 0}
              </div>
              <div className="font-roboto text-xs text-gray-400">1st Places</div>
            </div>
            <div className="text-center">
              <div className="font-bebas text-2xl text-[#00FFFC]">
                {team.numberOfRaceParticipated || 0}
              </div>
              <div className="font-roboto text-xs text-gray-400">Races</div>
            </div>
          </div>

          {/* Key Members */}
          {team.driversRiders?.length > 0 && (
            <div className="mb-4">
              <h4 className="font-roboto text-sm text-gray-300 mb-2">Key Members:</h4>
              <div className="flex flex-wrap gap-2">
                {team.driversRiders.slice(0, 3).map((member, idx) => (
                  <span key={idx} className="bg-gray-700 text-gray-200 px-2 py-1 rounded text-xs font-roboto">
                    {member}
                  </span>
                ))}
                {team.driversRiders.length > 3 && (
                  <span className="text-gray-400 text-xs font-roboto">
                    +{team.driversRiders.length - 3} more
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Rating & Rate Button */}
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Star className="w-4 h-4 text-yellow-400 mr-1" />
              <span className="font-roboto text-sm text-gray-300">
                {avgRating > 0
                  ? `${avgRating} (${team.fanRatings?.length || 0})`
                  : "No ratings"}
              </span>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setSelectedTeam(team);
                setRating(5);
                setComment("");
                setShowRatingModal(true);
              }}
              className="flex items-center bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-lg font-roboto text-sm font-semibold hover:opacity-90 transition-colors duration-300"
            >
              <StarIcon className="text-yellow-400 w-4 h-4 mr-1" />
              Rate Team
            </button>
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <div className="bg-neutral-900 min-h-screen">
      <NavBar />
      <div className="mt-18">
        <Header
          backgroundImage={racingScheduleHeader}
          title="Meet the Machines Behind the Glory"
          subtitle="A snapshot of Sri Lanka's top racing teams across various categories. Explore who they are, their racing styles, and what makes them stand out on the track."
        />

        <div className="py-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            {/* Filters Section */}
            <motion.div className="mb-12" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <div className="bg-neutral-800 border border-white/20 rounded-xl p-6 shadow-lg flex flex-col lg:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Search by team name or players..."
                    value={searchTerm}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    className="w-full bg-neutral-700 border border-white/20 rounded-lg pl-10 pr-4 py-3 text-white font-montserrat focus:outline-none focus:border-[#00FFFC] transition-colors duration-300"
                  />
                </div>

                <div className="lg:w-64 relative">
                  <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400 w-5 h-5" />
                  <select
                    value={selectedCategory}
                    onChange={(e) => handleCategoryChange(e.target.value)}
                    className="w-full bg-neutral-700 border border-white/20 rounded-lg pl-10 pr-4 py-3 text-white font-montserrat focus:outline-none focus:border-[#00FFFC] transition-colors duration-300 appearance-none"
                  >
                    <option value="">All Categories</option>
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                {(searchTerm || selectedCategory) && (
                  <button
                    onClick={handleClearFilters}
                    className="px-6 py-3 bg-neutral-600 border border-white/30 text-white rounded-lg font-roboto hover:bg-neutral-500 transition-colors duration-300"
                  >
                    Clear
                  </button>
                )}
              </div>
            </motion.div>

            {/* Error Message */}
            {error && (
              <motion.div className="mb-8 bg-red-900/20 border border-red-500 rounded-lg p-4" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
                <p className="font-montserrat text-red-400 text-center">{error}</p>
              </motion.div>
            )}

            {/* Teams Grid */}
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {[...Array(6)].map((_, idx) => (
                  <div key={idx} className="bg-gray-800 rounded-xl overflow-hidden animate-pulse">
                    <div className="h-48 bg-gray-700" />
                    <div className="p-6">
                      <div className="flex items-center mb-4">
                        <div className="w-12 h-12 bg-gray-700 rounded-full mr-4" />
                        <div>
                          <div className="h-6 bg-gray-700 rounded w-32 mb-2" />
                          <div className="h-4 bg-gray-700 rounded w-24" />
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-4 mb-4">
                        {[...Array(3)].map((_, i) => (
                          <div key={i} className="text-center">
                            <div className="h-8 bg-gray-700 rounded mb-1" />
                            <div className="h-3 bg-gray-700 rounded" />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredTeams.length === 0 ? (
              <motion.div className="text-center py-16" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
                <Users className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <h3 className="font-bebas text-2xl tracking-wider text-gray-400 mb-2">No Teams Found</h3>
                <p className="font-montserrat text-gray-500">
                  {searchTerm || selectedCategory
                    ? "Try adjusting your search criteria"
                    : "No teams available at the moment"}
                </p>
              </motion.div>
            ) : (
              <motion.div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredTeams.map((team) => (
                  <TeamCard key={team._id} team={team} />
                ))}
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* Rating Modal */}
      <RatingModal
        isOpen={showRatingModal}
        onClose={() => setShowRatingModal(false)}
        onSubmit={handleRatingSubmit}
        initialRating={rating}
        initialComment={comment}
        title={selectedTeam ? `Rate ${selectedTeam.teamName}` : "Rate"}
        submitting={ratingLoading}
      />

      <Footer />
    </div>
  );
};

export default Teams;
