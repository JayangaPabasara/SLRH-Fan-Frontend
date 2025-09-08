import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ThumbsUp,
  Star,
  Trophy,
  Calendar,
  X,
  Filter,
  Users,
} from "lucide-react";
import { playersAPI } from "../../utils/api";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const PlayerRating = () => {
  const [players, setPlayers] = useState([]);
  const [filters, setFilters] = useState({
    teams: [],
    categories: [],
  });
  const [loading, setLoading] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [search, setSearch] = useState("");
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [activePlayer, setActivePlayer] = useState(null);
  const [ratingValue, setRatingValue] = useState(5);
  const [ratingComment, setRatingComment] = useState("");
  const [submittingRating, setSubmittingRating] = useState(false);
  const [submittingVote, setSubmittingVote] = useState(null);
  const navigate = useNavigate();

  // utility to get current user id
  const getCurrentUserId = () => {
    try {
      const fanUserRaw = localStorage.getItem("fanUser");
      if (fanUserRaw) {
        const parsed = JSON.parse(fanUserRaw);
        return parsed.userId || parsed._id || parsed.id || null;
      }
      const slrh = localStorage.getItem("slrhUser");
      if (slrh) {
        const parsed = JSON.parse(slrh);
        return parsed.userId || parsed._id || parsed.id || null;
      }
    } catch (e) {}
    return null;
  };

  useEffect(() => {
    fetchFilters();
    fetchPlayers();
  }, [selectedTeam, selectedCategory, search]);

  const fetchFilters = async () => {
    try {
      const response = await playersAPI.getPublicFilters();
      const data = response?.data ?? response;
      setFilters(data);
    } catch (error) {
      console.error("Error fetching filters:", error);
    }
  };

  const fetchPlayers = async () => {
    setLoading(true);
    try {
      const params = {
        team: selectedTeam,
        category: selectedCategory,
        search,
        sort: "ratingDesc",
        limit: 50,
      };
      const response = await playersAPI.getPublicPlayers(params);
      const list = Array.isArray(response)
        ? response
        : response?.data ?? response?.players ?? [];
      const currentUserId = getCurrentUserId();

      const enriched = list.map((p) => ({
        ...p,
        voteCount: p.votes?.length ?? p.voteCount ?? 0,
        userVoted: currentUserId
          ? p.votes?.some((v) => v.userId === currentUserId) ?? false
          : false,
      }));

      console.log("players", enriched);
      setPlayers(enriched);
    } catch (error) {
      console.error("Error fetching players:", error);
      toast.error("Error loading players");
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async (playerId) => {
    setSubmittingVote(playerId);
    try {
      const toggleResp = await playersAPI.togglePlayerVote(playerId);
      console.log("toggle vote response:", toggleResp);

      const updatedResp = await playersAPI.getPublicPlayerById(playerId);
      const updated = updatedResp?.data ?? updatedResp;
      console.log("updated player after vote:", updated);

      const currentUserId = getCurrentUserId();
      const enriched = {
        ...updated,
        voteCount: updated.votes?.length ?? updated.voteCount ?? 0,
        userVoted: currentUserId
          ? updated.votes?.some((v) => v.userId === currentUserId) ?? false
          : false,
      };

      setPlayers((prev) =>
        prev.map((p) => (p._id === playerId ? enriched : p))
      );
    } catch (error) {
      console.error("Error voting:", error);
      if (error.response?.status === 401) {
        navigate("/login");
      } else {
      }
    } finally {
      setSubmittingVote(null);
    }
  };

  const openRatingModal = (player) => {
    setActivePlayer(player);
    setRatingValue(
      player.ratingSummary?.ratingAvg
        ? Math.round(player.ratingSummary.ratingAvg)
        : 5
    );
    setRatingComment("");
    setShowRatingModal(true);
  };

  const submitRating = async () => {
    if (!activePlayer) return;
    setSubmittingRating(true);

    try {
      const payload = {
        rating: ratingValue,
        comment: ratingComment,
      };

      const response = await playersAPI.addPublicRating(
        activePlayer._id,
        payload
      );
      console.log("add rating response:", response);

      const resData = response?.data ?? response;
      const ratingAvg = resData?.ratingAvg ?? resData?.data?.ratingAvg ?? null;
      const ratingCount =
        resData?.ratingCount ?? resData?.data?.ratingCount ?? null;

      setPlayers((prevPlayers) =>
        prevPlayers.map((player) => {
          if (player._id === activePlayer._id) {
            return {
              ...player,
              ratingSummary: {
                ratingAvg: ratingAvg ?? player.ratingSummary?.ratingAvg ?? 0,
                ratingCount:
                  ratingCount ?? player.ratingSummary?.ratingCount ?? 0,
              },
            };
          }
          return player;
        })
      );

      toast.success("Rating submitted successfully!");
      setShowRatingModal(false);
    } catch (error) {
      console.error("Error submitting rating:", error);
      if (error.response?.status === 401) {
        navigate("/login");
        toast.error("Please log in to submit a rating");
      } else {
        toast.error("Error submitting rating");
      }
    } finally {
      setSubmittingRating(false);
    }
  };

  const RatingStars = ({
    value = 0,
    onChange = () => {},
    interactive = false,
  }) => {
    const stars = [1, 2, 3, 4, 5];
    return (
      <div className="flex items-center gap-1">
        {stars.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => interactive && onChange(s)}
            disabled={!interactive}
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 ${
              interactive ? "hover:scale-110 cursor-pointer" : "cursor-default"
            } ${
              s <= value
                ? "bg-gradient-to-r from-yellow-400 to-orange-500 text-white shadow-lg"
                : "bg-gray-200 dark:bg-neutral-600 text-gray-400 dark:text-gray-500"
            }`}
          >
            <Star className={`w-4 h-4 ${s <= value ? "fill-current" : ""}`} />
          </button>
        ))}
      </div>
    );
  };

  // PlayerCard component
  const PlayerCard = React.memo(
    ({ player }) => (
      <motion.div
        layout
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ y: -4, transition: { duration: 0.2 } }}
        className="bg-white dark:bg-neutral-800 rounded-2xl shadow-lg hover:shadow-2xl overflow-hidden group transition-all duration-300 border border-gray-100 dark:border-neutral-700"
        onClick={() => navigate(`/people/player/profile/${player._id}`)}
        role="button"
        tabIndex={0}
        initial={false}
      >
        {/* Card Image */}
        <div className="relative h-48 w-full overflow-hidden">
          <img
            src={player.profilePicture || "/images/default-profile.png"}
            alt={player.name}
            className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-500"
            onError={(e) => {
              e.currentTarget.src = "/images/default-profile.png";
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

          {/* Team Tag */}
          <div className="absolute font-bebas tracking-wider top-3 left-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-3 py-1 rounded-full text-xs font-medium shadow-lg">
            {player.teamName || "Independent"}
          </div>

          {/* Rating Badge */}
          <div className="absolute font-roboto top-3 right-3 bg-black/50 backdrop-blur-sm text-white px-2 py-1 rounded-full text-xs flex items-center gap-1">
            <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
            {player.ratingSummary?.ratingAvg
              ? player.ratingSummary.ratingAvg.toFixed(1)
              : "—"}
          </div>
        </div>

        {/* Card Content */}
        <div className="p-5">
          {/* Name + Category */}
          <div className="mb-3">
            <h3 className="text-lg font-bold font-bebas tracking-wider text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-[#00FFFC] transition-colors">
              {player.name}
            </h3>
            <p className="text-sm font-montserrat text-gray-600 dark:text-gray-300 font-medium">
              {player.raceCategory}
            </p>
          </div>

          {/* Stats */}
          <div className="flex items-center gap-4 text-xs font-roboto text-gray-500 dark:text-gray-400 mb-4">
            <div className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {player.numberOfRacesParticipated || 0} Races
            </div>
            <div className="flex items-center gap-1">
              <Trophy className="w-3 h-3" />
              {player.numberOfTrophies || 0} Wins
            </div>
          </div>

          {/* Vote and Rating Section */}
          <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-neutral-700">
            {/* Vote Button */}
            <div className="flex items-center gap-2">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleVote(player._id);
                }}
                disabled={submittingVote === player._id}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all duration-200 ${
                  player.userVoted
                    ? "bg-blue-600 text-white shadow-lg"
                    : "bg-gray-100 dark:bg-neutral-700 text-gray-600 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-neutral-600"
                } disabled:opacity-50`}
              >
                {submittingVote === player._id ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
                ) : (
                  <ThumbsUp
                    className={`w-4 h-4 ${
                      player.userVoted ? "fill-current" : ""
                    }`}
                  />
                )}
                <span className="text-xs font-medium">
                  {player.voteCount || 0}
                </span>
              </button>
            </div>

            {/* Rate Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                openRatingModal(player);
              }}
              className="px-4 font-bebas tracking-wider py-1.5 rounded-lg bg-gradient-to-r from-yellow-500 to-orange-500 text-white text-xs font-medium hover:scale-105 transition-all duration-200 shadow-lg"
            >
              ⭐ Rate
            </button>
          </div>
        </div>
      </motion.div>
    ),
    (prevProps, nextProps) => {
      const a = prevProps.player;
      const b = nextProps.player;
      return (
        a._id === b._id &&
        (a.voteCount ?? 0) === (b.voteCount ?? 0) &&
        (a.userVoted ? true : false) === (b.userVoted ? true : false) &&
        (a.ratingSummary?.ratingAvg ?? null) ===
          (b.ratingSummary?.ratingAvg ?? null) &&
        (a.profilePicture ?? "") === (b.profilePicture ?? "") &&
        (a.name ?? "") === (b.name ?? "")
      );
    }
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h2 className="text-3xl font-bebas tracking-wider font-bold text-white mb-4 flex items-center justify-center gap-3">
          <Users className="w-8 h-8 text-blue-400" />
          Drivers & Riders Rating
        </h2>
        <p className="text-gray-400 font-montserrat max-w-2xl mx-auto">
          Rate and vote for your favorite drivers and riders based on their
          performance, skill, and racing spirit.
        </p>
      </motion.div>

      {/* Filters - Mobile */}
      <div className="md:hidden">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowFilterModal(true)}
            className="flex items-center gap-2 bg-white dark:bg-neutral-800 rounded-2xl px-4 py-3 shadow-lg border border-gray-200 dark:border-neutral-700 text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-50 dark:hover:bg-neutral-700 transition-all"
          >
            <Filter className="w-5 h-5" />
            Filters
          </button>

          <div className="flex-1">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search players..."
              className="w-full rounded-2xl border border-gray-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 px-4 py-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
            />
          </div>
        </div>
      </div>

      {/* Filters - Desktop */}
      <div className="hidden md:block bg-white dark:bg-neutral-800 rounded-3xl p-6 shadow-xl border border-gray-200 dark:border-neutral-700">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Team
            </label>
            <select
              value={selectedTeam}
              onChange={(e) => setSelectedTeam(e.target.value)}
              className="w-full rounded-xl border border-gray-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 px-4 py-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
            >
              <option value="">All Teams</option>
              {filters.teams.map((team) => (
                <option key={team._id} value={team._id}>
                  {team.teamName}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Category
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full rounded-xl border border-gray-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 px-4 py-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
            >
              <option value="">All Categories</option>
              {filters.categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Search
            </label>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search players..."
              className="w-full rounded-xl border border-gray-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 px-4 py-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
            />
          </div>

          <div className="flex items-end">
            <button
              onClick={() => {
                setSelectedTeam("");
                setSelectedCategory("");
                setSearch("");
              }}
              className="w-full px-6 py-3 rounded-xl bg-gray-100 dark:bg-neutral-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-neutral-600 font-medium transition-all"
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Players Grid */}
      <div className="space-y-6">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-400">Loading players...</p>
            </div>
          </div>
        ) : players.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🏁</div>
            <h3 className="text-xl font-semibold text-white mb-2">
              No players found
            </h3>
            <p className="text-gray-400">
              Try adjusting your filters or search terms
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            <AnimatePresence>
              {players.map((player) => (
                <PlayerCard key={player._id} player={player} />
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Mobile Filter Modal */}
      <AnimatePresence>
        {showFilterModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
          >
            <div
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
              onClick={() => setShowFilterModal(false)}
            />
            <motion.div
              initial={{ y: "100%", scale: 0.95 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: "100%", scale: 0.95 }}
              className="relative bg-white dark:bg-neutral-800 w-full max-w-md rounded-2xl sm:rounded-3xl shadow-2xl border border-gray-200 dark:border-neutral-700"
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold font-bebas tracking-wider text-gray-900 dark:text-white">
                    Filter Players
                  </h3>
                  <button
                    onClick={() => setShowFilterModal(false)}
                    className="p-2 rounded-full bg-gray-100 dark:bg-neutral-700 hover:bg-gray-200 dark:hover:bg-neutral-600 transition-colors"
                  >
                    <X className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Team
                    </label>
                    <select
                      value={selectedTeam}
                      onChange={(e) => setSelectedTeam(e.target.value)}
                      className="w-full rounded-xl border border-gray-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 px-4 py-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">All Teams</option>
                      {filters.teams.map((team) => (
                        <option key={team._id} value={team._id}>
                          {team.teamName}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Category
                    </label>
                    <select
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="w-full rounded-xl border border-gray-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 px-4 py-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">All Categories</option>
                      {filters.categories.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="mt-6 flex gap-3">
                  <button
                    onClick={() => {
                      setSelectedTeam("");
                      setSelectedCategory("");
                      setSearch("");
                      setShowFilterModal(false);
                    }}
                    className="flex-1 px-4 py-3 rounded-xl border border-gray-300 dark:border-neutral-600 text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-50 dark:hover:bg-neutral-700 transition-colors"
                  >
                    Reset
                  </button>
                  <button
                    onClick={() => setShowFilterModal(false)}
                    className="flex-1 px-4 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-medium hover:from-blue-700 hover:to-purple-700 transition-all duration-200"
                  >
                    Apply
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Rating Modal */}
      <AnimatePresence>
        {showRatingModal && activePlayer && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setShowRatingModal(false)}
            />
            <motion.div
              initial={{ y: 50, scale: 0.95, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: 50, scale: 0.95, opacity: 0 }}
              className="relative bg-white dark:bg-neutral-800 max-w-md w-full rounded-3xl shadow-2xl border border-gray-200 dark:border-neutral-700"
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold font-bebas tracking-wider text-gray-900 dark:text-white">
                    Rate Player
                  </h3>
                  <button
                    onClick={() => setShowRatingModal(false)}
                    className="p-2 rounded-full bg-gray-100 dark:bg-neutral-700 hover:bg-gray-200 dark:hover:bg-neutral-600 transition-colors"
                  >
                    <X className="w-6 h-6 text-gray-600 dark:text-gray-300" />
                  </button>
                </div>

                {/* Player Info */}
                <div className="flex items-center gap-4 mb-6 p-4 bg-gray-50 dark:bg-neutral-700 rounded-2xl">
                  <img
                    src={
                      activePlayer.profilePicture ||
                      "/images/default-profile.png"
                    }
                    alt={activePlayer.name}
                    className="w-16 h-16 rounded-full object-cover"
                  />
                  <div>
                    <h4 className="font-bold font-bebas tracking-wider text-lg text-gray-900 dark:text-white">
                      {activePlayer.name}
                    </h4>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      {activePlayer.raceCategory}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <Star className="w-4 h-4 text-yellow-500 fill-current" />
                      <span className="text-sm text-gray-600 dark:text-gray-300">
                        {activePlayer.ratingSummary?.ratingAvg?.toFixed(1) ||
                          "No ratings"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Rating Form */}
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                      Your Rating
                    </label>
                    <div className="flex items-center justify-center">
                      <RatingStars
                        value={ratingValue}
                        onChange={(v) => setRatingValue(v)}
                        interactive
                      />
                    </div>
                    <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-2">
                      {ratingValue === 1 && "Poor performance"}
                      {ratingValue === 2 && "Below average"}
                      {ratingValue === 3 && "Average performance"}
                      {ratingValue === 4 && "Good racer"}
                      {ratingValue === 5 && "Excellent racer"}
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Comment (Optional)
                    </label>
                    <textarea
                      value={ratingComment}
                      onChange={(e) => setRatingComment(e.target.value)}
                      placeholder="Share your thoughts about this player's performance..."
                      className="w-full rounded-xl border border-gray-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 p-4 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all resize-none"
                      rows={4}
                    />
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => setShowRatingModal(false)}
                      className="flex-1 px-4 py-3 rounded-xl border border-gray-300 dark:border-neutral-600 text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-50 dark:hover:bg-neutral-700 transition-all"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={submitRating}
                      disabled={submittingRating}
                      className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-3 rounded-xl font-medium hover:from-blue-700 hover:to-purple-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {submittingRating ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                          Submitting...
                        </>
                      ) : (
                        <>
                          <Star className="w-4 h-4" />
                          Submit Rating
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
export default PlayerRating;
