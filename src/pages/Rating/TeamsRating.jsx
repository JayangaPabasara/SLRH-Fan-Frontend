import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ThumbsUp, Star, Trophy, X, Filter, Shield } from "lucide-react";
import { teamsAPI } from "../../utils/api";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const TeamsRating = () => {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [categories, setCategories] = useState([]);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [activeTeam, setActiveTeam] = useState(null);
  const [ratingValue, setRatingValue] = useState(5);
  const [ratingComment, setRatingComment] = useState("");
  const [submittingRating, setSubmittingRating] = useState(false);
  const [submittingVote, setSubmittingVote] = useState(null);
  const navigate = useNavigate();

  // return user id from localStorage
  const getCurrentUserId = () => {
    try {
      const fanUserRaw = localStorage.getItem("fanUser");
      if (fanUserRaw) {
        const parsed = JSON.parse(fanUserRaw);
        return parsed.userId || parsed._id || parsed.id || null;
      }
      const slrhRaw = localStorage.getItem("slrhUser");
      if (slrhRaw) {
        const parsed = JSON.parse(slrhRaw);
        return parsed.userId || parsed._id || parsed.id || null;
      }
    } catch (e) {}
    return null;
  };

  useEffect(() => {
    fetchTeams();
    fetchCategories();
  }, [search, categoryFilter]);

  const fetchTeams = async () => {
    setLoading(true);
    try {
      const response = await teamsAPI.getPublicTeams({
        search,
        category: categoryFilter,
        sort: "rating",
        limit: 50,
      });

      const arr = Array.isArray(response)
        ? response
        : Array.isArray(response?.data)
        ? response.data
        : response?.teams ?? response?.data?.teams ?? [];

      const currentUserId = getCurrentUserId();

      const enriched = arr.map((t) => ({
        ...t,
        voteCount: t.votes?.length ?? t.voteCount ?? 0,
        userVoted: currentUserId
          ? t.votes?.some((v) => v.userId === currentUserId) ?? false
          : false,
      }));

      console.log("Fetched teams:", enriched);
      setTeams(enriched);
    } catch (error) {
      console.error("Error fetching teams:", error);
      toast.error("Error loading teams");
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await teamsAPI.getPublicFilters();
      const cats = response?.data?.categories ?? response?.categories ?? [];
      setCategories(cats);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  const handleVote = async (teamId) => {
    setSubmittingVote(teamId);
    try {
      const toggleResp = await teamsAPI.toggleTeamVote(teamId);
      console.log("toggle vote response:", toggleResp);

      const updatedResp = await teamsAPI.getPublicTeamById(teamId);
      const updated = updatedResp?.data ?? updatedResp;

      console.log("updated team after vote:", updated);

      const currentUserId = getCurrentUserId();
      const enriched = {
        ...updated,
        voteCount: updated.votes?.length ?? updated.voteCount ?? 0,
        userVoted: currentUserId
          ? updated.votes?.some((v) => v.userId === currentUserId) ?? false
          : false,
      };

      setTeams((prev) => prev.map((t) => (t._id === teamId ? enriched : t)));
    } catch (error) {
      console.error("Error voting:", error);
      if (error.response?.status === 401) {
        navigate("/login");
        toast.error("Please log in to vote");
      } else {
        toast.error("Error updating vote");
      }
    } finally {
      setSubmittingVote(null);
    }
  };

  const openRatingModal = (team) => {
    setActiveTeam(team);
    // compute initial rating
    const avgRating =
      team.fanRatings && team.fanRatings.length > 0
        ? Math.round(
            team.fanRatings.reduce((s, r) => s + (r.rating || 0), 0) /
              team.fanRatings.length
          )
        : 5;
    setRatingValue(avgRating || 5);
    setRatingComment("");
    setShowRatingModal(true);
  };

  const submitRating = async () => {
    if (!activeTeam) return;
    setSubmittingRating(true);
    try {
      const payload = { rating: ratingValue, comment: ratingComment };
      const response = await teamsAPI.addTeamRating(activeTeam._id, payload);
      console.log("add team rating response:", response);

      // derive updated values from response
      const resData = response?.data ?? response;
      const avg = resData?.ratingAvg ?? resData?.data?.ratingAvg ?? null;
      const count = resData?.ratingCount ?? resData?.data?.ratingCount ?? null;

      setTeams((prevTeams) =>
        prevTeams.map((team) => {
          if (team._id === activeTeam._id) {
            return {
              ...team,
              averageRating: avg ?? team.averageRating,
              totalRatings: count ?? team.totalRatings,
            };
          }
          return team;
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

  const calculateAverageRating = (fanRatings) => {
    if (!fanRatings || fanRatings.length === 0) return 0;
    const sum = fanRatings.reduce(
      (total, rating) => total + (rating.rating || 0),
      0
    );
    return sum / fanRatings.length;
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

  const TeamCard = React.memo(
    ({ team }) => {
      const averageRating = calculateAverageRating(team.fanRatings);

      return (
        <motion.div
          layout
          animate={{ opacity: 1, y: 0 }}
          whileHover={{ y: -4, transition: { duration: 0.2 } }}
          className="bg-white dark:bg-neutral-800 rounded-2xl shadow-lg hover:shadow-2xl overflow-hidden group transition-all duration-300 border border-gray-100 dark:border-neutral-700"
          onClick={() => navigate(`/people/team/profile/${team._id}`)}
          role="button"
          tabIndex={0}
          initial={false}
        >
          {/* Card Image */}
          <div className="relative h-48 w-full overflow-hidden">
            <img
              src={team.bannerPoster || "/images/default-team.jpg"}
              alt={team.teamName}
              className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-500"
              onError={(e) => {
                e.currentTarget.src = "/images/default-team.jpg";
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

            {/* Team Logo */}
            {team.teamLogo && (
              <div className="absolute top-3 left-3 w-12 h-12 bg-white rounded-full p-2 shadow-lg">
                <img
                  src={team.teamLogo}
                  alt={`${team.teamName} logo`}
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              </div>
            )}

            {/* Rating Badge */}
            <div className="absolute font-roboto top-3 right-3 bg-black/50 backdrop-blur-sm text-white px-2 py-1 rounded-full text-xs flex items-center gap-1">
              <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
              {averageRating ? averageRating.toFixed(1) : "—"}
            </div>

            {/* Trophy Count */}
            <div className="absolute bottom-3 right-3 bg-black/50 backdrop-blur-sm text-white px-2 py-1 rounded-full text-xs flex items-center gap-1">
              <Trophy className="w-3 h-3" />
              {team.numberOfTrofie || 0}
            </div>
          </div>

          {/* Card Content */}
          <div className="p-5">
            <div className="mb-3">
              <h3 className="text-lg font-bold font-bebas tracking-wider text-gray-900 dark:text-white group-hover:text-green-600 dark:group-hover:text-green-400 transition-colors">
                {team.teamName}
              </h3>
              <p className="text-sm font-montserrat text-gray-600 dark:text-gray-300">
                {team.raceCategories && team.raceCategories.length > 0
                  ? team.raceCategories.join(", ")
                  : "Multi-Category Team"}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 mb-4 text-xs font-roboto text-gray-500 dark:text-gray-400">
              <div className="text-center p-2 bg-gray-50 dark:bg-neutral-700 rounded-lg">
                <div className="font-bold text-lg text-gray-900 dark:text-white">
                  {team.numberOfRaceParticipated || 0}
                </div>
                <div>Races</div>
              </div>
              <div className="text-center p-2 bg-gray-50 dark:bg-neutral-700 rounded-lg">
                <div className="font-bold text-lg text-yellow-600">
                  {team.numberOfTrofie || 0}
                </div>
                <div>Trophies</div>
              </div>
              <div className="text-center p-2 bg-gray-50 dark:bg-neutral-700 rounded-lg">
                <div className="font-bold text-lg text-blue-600">
                  {team.driversRiders ? team.driversRiders.length : 0}
                </div>
                <div>Members</div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-neutral-700">
              <div className="flex items-center gap-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleVote(team._id);
                  }}
                  disabled={submittingVote === team._id}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all duration-200 ${
                    team.userVoted
                      ? "bg-green-600 text-white shadow-lg"
                      : "bg-gray-100 dark:bg-neutral-700 text-gray-600 dark:text-gray-300 hover:bg-green-50 dark:hover:bg-neutral-600"
                  } disabled:opacity-50`}
                >
                  {submittingVote === team._id ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
                  ) : (
                    <ThumbsUp
                      className={`w-4 h-4 ${
                        team.userVoted ? "fill-current" : ""
                      }`}
                    />
                  )}
                  <span className="text-xs font-medium">
                    {team.voteCount || 0}
                  </span>
                </button>
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  openRatingModal(team);
                }}
                className="px-4 font-bebas tracking-wider py-1.5 rounded-lg bg-gradient-to-r from-yellow-500 to-orange-500 text-white text-xs font-medium hover:scale-105 transition-all duration-200 shadow-lg"
              >
                ⭐ Rate
              </button>
            </div>
          </div>
        </motion.div>
      );
    },
    (prevProps, nextProps) => {
      const a = prevProps.team;
      const b = nextProps.team;
      return (
        a._id === b._id &&
        (a.voteCount ?? 0) === (b.voteCount ?? 0) &&
        (a.userVoted ? true : false) === (b.userVoted ? true : false) &&
        (calculateAverageRating(a.fanRatings) ?? 0) ===
          (calculateAverageRating(b.fanRatings) ?? 0) &&
        (a.bannerPoster ?? "") === (b.bannerPoster ?? "") &&
        (a.teamName ?? "") === (b.teamName ?? "")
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
          <Shield className="w-8 h-8 text-green-400" />
          Racing Teams Rating
        </h2>
        <p className="text-gray-400 font-montserrat max-w-2xl mx-auto">
          Rate and vote for the best racing teams based on their performance,
          team spirit, and achievements in motorsport.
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
              placeholder="Search teams..."
              className="w-full rounded-2xl border border-gray-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 px-4 py-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
            />
          </div>
        </div>
      </div>

      {/* Filters - Desktop */}
      <div className="hidden md:block bg-white dark:bg-neutral-800 rounded-3xl p-6 shadow-xl border border-gray-200 dark:border-neutral-700">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Category
            </label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full rounded-xl border border-gray-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 px-4 py-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
            >
              <option value="">All Categories</option>
              {categories.map((category) => (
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
              placeholder="Search teams..."
              className="w-full rounded-xl border border-gray-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 px-4 py-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
            />
          </div>

          <div className="flex items-end">
            <button
              onClick={() => {
                setCategoryFilter("");
                setSearch("");
              }}
              className="w-full px-6 py-3 rounded-xl bg-gray-100 dark:bg-neutral-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-neutral-600 font-medium transition-all"
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Teams */}
      <div className="space-y-6">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
              <p className="mt-4 text-gray-400">Loading teams...</p>
            </div>
          </div>
        ) : teams.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🏆</div>
            <h3 className="text-xl font-semibold text-white mb-2">
              No teams found
            </h3>
            <p className="text-gray-400">
              Try adjusting your filters or search terms
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence>
              {teams.map((team) => (
                <TeamCard key={team._id} team={team} />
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
                    Filter Teams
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
                      Category
                    </label>
                    <select
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value)}
                      className="w-full rounded-xl border border-gray-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 px-4 py-3 text-gray-900 dark:text-white"
                    >
                      <option value="">All Categories</option>
                      {categories.map((category) => (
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
                      setCategoryFilter("");
                      setSearch("");
                      setShowFilterModal(false);
                    }}
                    className="flex-1 px-4 py-3 rounded-xl border border-gray-300 dark:border-neutral-600 text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-50 dark:hover:bg-neutral-700 transition-colors"
                  >
                    Reset
                  </button>
                  <button
                    onClick={() => setShowFilterModal(false)}
                    className="flex-1 px-4 py-3 rounded-xl bg-gradient-to-r from-green-600 to-emerald-600 text-white font-medium hover:from-green-700 hover:to-emerald-700 transition-all duration-200"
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
        {showRatingModal && activeTeam && (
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
                    Rate Team
                  </h3>
                  <button
                    onClick={() => setShowRatingModal(false)}
                    className="p-2 rounded-full bg-gray-100 dark:bg-neutral-700 hover:bg-gray-200 dark:hover:bg-neutral-600 transition-colors"
                  >
                    <X className="w-6 h-6 text-gray-600 dark:text-gray-300" />
                  </button>
                </div>

                <div className="flex items-center gap-4 mb-6 p-4 bg-gray-50 dark:bg-neutral-700 rounded-2xl">
                  <div className="relative">
                    {activeTeam.teamLogo ? (
                      <img
                        src={activeTeam.teamLogo}
                        alt={`${activeTeam.teamName} logo`}
                        className="w-16 h-16 rounded-full object-cover bg-white p-2"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-gradient-to-r from-green-600 to-emerald-600 flex items-center justify-center">
                        <Shield className="w-8 h-8 text-white" />
                      </div>
                    )}
                  </div>
                  <div>
                    <h4 className="font-bold font-bebas tracking-wider text-lg text-gray-900 dark:text-white">
                      {activeTeam.teamName}
                    </h4>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      {activeTeam.raceCategories &&
                      activeTeam.raceCategories.length > 0
                        ? activeTeam.raceCategories.join(", ")
                        : "Multi-Category Team"}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <Star className="w-4 h-4 text-yellow-500 fill-current" />
                      <span className="text-sm text-gray-600 dark:text-gray-300">
                        {calculateAverageRating(activeTeam.fanRatings)?.toFixed(
                          1
                        ) || "No ratings"}{" "}
                        (
                        {activeTeam.fanRatings
                          ? activeTeam.fanRatings.length
                          : 0}{" "}
                        ratings)
                      </span>
                    </div>
                  </div>
                </div>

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
                      {ratingValue === 1 && "Poor team performance"}
                      {ratingValue === 2 && "Below average team"}
                      {ratingValue === 3 && "Average team"}
                      {ratingValue === 4 && "Great team"}
                      {ratingValue === 5 && "Outstanding team"}
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Comment (Optional)
                    </label>
                    <textarea
                      value={ratingComment}
                      onChange={(e) => setRatingComment(e.target.value)}
                      placeholder="Share your thoughts about this team's performance..."
                      className="w-full rounded-xl border border-gray-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 p-4 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all resize-none"
                      rows={4}
                    />
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => setShowRatingModal(false)}
                      className="flex-1 px-4 py-3 rounded-xl border border-gray-300 dark:border-neutral-600 text-gray-700 dark:text-gray-300"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={submitRating}
                      disabled={submittingRating}
                      className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 text-white px-4 py-3 rounded-xl font-medium"
                    >
                      {submittingRating ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>{" "}
                          Submitting...
                        </>
                      ) : (
                        <>
                          <span className="flex items-center gap-5">
                            <Star className="w-4 h-4" /> Submit Rating
                          </span>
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

export default TeamsRating;
