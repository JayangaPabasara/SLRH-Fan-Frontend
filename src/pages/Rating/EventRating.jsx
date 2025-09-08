import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ThumbsUp,
  Star,
  Trophy,
  Calendar,
  X,
  Filter,
  MapPin,
  Clock,
  Flag,
  Award,
} from "lucide-react";
import { raceAPI } from "../../utils/api";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const EventRating = () => {
  const [races, setRaces] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [activeRace, setActiveRace] = useState(null);
  const [ratingValue, setRatingValue] = useState(5);
  const [ratingComment, setRatingComment] = useState("");
  const [submittingRating, setSubmittingRating] = useState(false);
  const [submittingVote, setSubmittingVote] = useState(null);
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [statuses, setStatuses] = useState([]);

  // Get current user id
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

  // compute rating stats from fanRatings array
  const computeRatingFromFanRatings = (fanRatings) => {
    if (!Array.isArray(fanRatings) || fanRatings.length === 0) {
      return { averageRating: null, totalRatings: 0 };
    }
    const total = fanRatings.length;
    const sum = fanRatings.reduce((s, r) => s + (Number(r.rating) || 0), 0);
    const avg = total > 0 ? sum / total : 0;
    return { averageRating: Math.round(avg * 10) / 10, totalRatings: total };
  };

  useEffect(() => {
    fetchRaces();
  }, [search, categoryFilter, statusFilter]);

  const fetchRaces = async () => {
    setLoading(true);
    try {
      const response = await raceAPI.getAllRaces({
        search,
        category: categoryFilter,
        status: statusFilter,
        limit: 50,
      });

      const arr = Array.isArray(response)
        ? response
        : Array.isArray(response?.data)
        ? response.data
        : response?.races ?? response?.data?.races ?? [];

      const currentUserId = getCurrentUserId();

      const enriched = arr.map((r) => {
        const { averageRating, totalRatings } = computeRatingFromFanRatings(
          r.fanRatings
        );
        return {
          ...r,
          averageRating: r.averageRating ?? averageRating ?? null,
          totalRatings: r.totalRatings ?? totalRatings ?? 0,
          voteCount: r.votes?.length ?? r.voteCount ?? 0,
          userVoted: currentUserId
            ? r.votes?.some((v) => v.userId === currentUserId) ?? false
            : false,
        };
      });

      console.log("Fetched races:", enriched);
      setRaces(enriched);
      const uniqueCategories = [
        ...new Set(enriched.map((r) => r.category).filter(Boolean)),
      ];
      setCategories(uniqueCategories);

      const deriveStatus = (race) => {
        if (race.streamStatus === "Offline") return "Completed";

        const now = new Date();
        const raceDate = new Date(race.date);

        if (raceDate > now) return "Upcoming";
        if (raceDate.toDateString() === now.toDateString()) return "Live";
        return "Completed";
      };

      const uniqueStatuses = [...new Set(enriched.map((r) => deriveStatus(r)))];
      setStatuses(uniqueStatuses);
    } catch (error) {
      console.error("Error fetching races:", error);
      toast.error("Error loading races");
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async (raceId) => {
    setSubmittingVote(raceId);
    try {
      const toggleResp = await raceAPI.toggleRaceVote(raceId);
      console.log("toggle vote response:", toggleResp);

      // Fetch updated race from server
      const updatedResp = await raceAPI.getRaceById(raceId);
      const updated = updatedResp?.data ?? updatedResp;

      // Compute rating if backend didn't attach
      const { averageRating, totalRatings } = computeRatingFromFanRatings(
        updated.fanRatings
      );

      const currentUserId = getCurrentUserId();
      const enriched = {
        ...updated,
        averageRating: updated.averageRating ?? averageRating ?? null,
        totalRatings: updated.totalRatings ?? totalRatings ?? 0,
        voteCount: updated.votes?.length ?? updated.voteCount ?? 0,
        userVoted: currentUserId
          ? updated.votes?.some((v) => v.userId === currentUserId) ?? false
          : false,
      };

      setRaces((prev) => prev.map((r) => (r._id === raceId ? enriched : r)));
    } catch (error) {
      console.error("Error voting:", error);
      if (error.response?.status === 401) {
        navigate("/login");
      } else {
        toast.error("Error updating vote");
      }
    } finally {
      setSubmittingVote(null);
    }
  };

  const openRatingModal = (race) => {
    setActiveRace(race);

    const computed = computeRatingFromFanRatings(race.fanRatings);
    const value = race.averageRating
      ? Math.round(race.averageRating)
      : computed.averageRating
      ? Math.round(computed.averageRating)
      : 5;

    setRatingValue(value || 5);
    setRatingComment("");
    setShowRatingModal(true);
  };

  const submitRating = async () => {
    if (!activeRace) return;
    setSubmittingRating(true);

    try {
      const payload = { rating: ratingValue, comment: ratingComment };
      const response = await raceAPI.addRating(activeRace._id, payload);
      console.log("add rating response:", response);

      const resData = response?.data ?? response;
      const updatedRace =
        resData?.data && typeof resData.data === "object"
          ? resData.data
          : resData;

      const { averageRating, totalRatings } = computeRatingFromFanRatings(
        updatedRace.fanRatings
      );

      const enriched = {
        ...updatedRace,
        averageRating: updatedRace.averageRating ?? averageRating ?? null,
        totalRatings: updatedRace.totalRatings ?? totalRatings ?? 0,
        voteCount: updatedRace.votes?.length ?? updatedRace.voteCount ?? 0,
      };

      setRaces((prevRaces) =>
        prevRaces.map((r) => (r._id === activeRace._id ? enriched : r))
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

  const getStatusColor = (race) => {
    const now = new Date();
    const raceDate = new Date(race.date);

    if (raceDate > now) return "text-blue-600 dark:text-blue-400";
    if (raceDate.toDateString() === now.toDateString())
      return "text-green-600 dark:text-green-400";
    return "text-gray-600 dark:text-gray-400";
  };

  const getStatusText = (race) => {
    if (race.streamStatus === "Offline") return "Completed";

    const now = new Date();
    const raceDate = new Date(race.date);

    if (raceDate > now) return "Upcoming";
    if (raceDate.toDateString() === now.toDateString()) return "Live";
    return "Completed";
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

  const RaceCard = React.memo(
    ({ race }) => (
      <motion.div
        layout
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ y: -4, transition: { duration: 0.2 } }}
        className="bg-white dark:bg-neutral-800 rounded-2xl shadow-lg hover:shadow-2xl overflow-hidden group transition-all duration-300 border border-gray-100 dark:border-neutral-700"
        onClick={() => navigate(`/racing/event/${race._id}`)}
        role="button"
        tabIndex={0}
        initial={false}
      >
        {/* Card Image */}
        <div className="relative h-48 w-full overflow-hidden">
          <img
            src={race.banner || "/images/default-race.jpg"}
            alt={race.name}
            className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-500"
            onError={(e) => {
              e.currentTarget.src = "/images/default-race.jpg";
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

          {/* Category Tag */}
          <div className="absolute font-bebas tracking-wider top-3 left-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-3 py-1 rounded-full text-xs font-medium shadow-lg">
            {race.category}
          </div>

          {/* Status Badge */}
          <div className="absolute top-3 right-3 bg-black/50 backdrop-blur-sm text-white px-2 py-1 rounded-full text-xs flex items-center gap-1">
            <Flag className="w-3 h-3" />
            {getStatusText(race)}
          </div>

          {/* Rating Badge */}
          <div className="absolute bottom-3 right-3 bg-black/50 backdrop-blur-sm text-white px-2 py-1 rounded-full text-xs flex items-center gap-1">
            <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
            {race.averageRating !== null && race.averageRating !== undefined
              ? Number(race.averageRating).toFixed(1)
              : "—"}
          </div>
        </div>

        {/* Card Content */}
        <div className="p-5">
          <div className="mb-3">
            <h3 className="text-lg font-bold font-bebas tracking-wider text-gray-900 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
              {race.name}
            </h3>
            <div className="flex items-center gap-2 text-sm font-montserrat text-gray-600 dark:text-gray-300">
              <MapPin className="w-4 h-4" />
              {race.trackName} • {race.location}
            </div>
          </div>

          <div className="space-y-2 mb-4">
            <div className="flex items-center gap-2 text-xs font-roboto text-gray-500 dark:text-gray-400">
              <Calendar className="w-3 h-3" />
              {new Date(race.date).toLocaleDateString()}
            </div>
            <div className="flex items-center gap-2 text-xs font-roboto text-gray-500 dark:text-gray-400">
              <Clock className="w-3 h-3" />
              {race.startTime} • {race.duration}
            </div>
            <div className="flex items-center gap-2 text-xs font-roboto text-gray-500 dark:text-gray-400">
              <Trophy className="w-3 h-3" />
              {race.participants?.length || 0} Participants
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-neutral-700">
            <div className="flex items-center gap-2">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleVote(race._id);
                }}
                disabled={submittingVote === race._id}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all duration-200 ${
                  race.userVoted
                    ? "bg-purple-600 text-white shadow-lg"
                    : "bg-gray-100 dark:bg-neutral-700 text-gray-600 dark:text-gray-300 hover:bg-purple-50 dark:hover:bg-neutral-600"
                } disabled:opacity-50`}
              >
                {submittingVote === race._id ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
                ) : (
                  <ThumbsUp
                    className={`w-4 h-4 ${
                      race.userVoted ? "fill-current" : ""
                    }`}
                  />
                )}
                <span className="text-xs font-medium">
                  {race.voteCount || 0}
                </span>
              </button>
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation();
                openRatingModal(race);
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
      const a = prevProps.race;
      const b = nextProps.race;
      return (
        a._id === b._id &&
        (a.voteCount ?? 0) === (b.voteCount ?? 0) &&
        !!a.userVoted === !!b.userVoted &&
        (a.averageRating ?? null) === (b.averageRating ?? null) &&
        (a.banner ?? "") === (b.banner ?? "") &&
        (a.name ?? "") === (b.name ?? "")
      );
    }
  );

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h2 className="text-3xl font-bebas tracking-wider font-bold text-white mb-4 flex items-center justify-center gap-3">
          <Trophy className="w-8 h-8 text-purple-400" />
          Race Events Rating
        </h2>
        <p className="text-gray-400 font-montserrat max-w-2xl mx-auto">
          Rate and vote for the most exciting race events based on competition
          quality, organization, and entertainment value.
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
              placeholder="Search races..."
              className="w-full rounded-2xl border border-gray-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 px-4 py-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
            />
          </div>
        </div>
      </div>

      {/* Filters - Desktop */}
      <div className="hidden md:block bg-white dark:bg-neutral-800 rounded-3xl p-6 shadow-xl border border-gray-200 dark:border-neutral-700">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Category
            </label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="..."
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
              Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="..."
            >
              <option value="">All Status</option>
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status}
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
              placeholder="Search races..."
              className="w-full rounded-xl border border-gray-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 px-4 py-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
            />
          </div>

          <div className="flex items-end">
            <button
              onClick={() => {
                setCategoryFilter("");
                setStatusFilter("");
                setSearch("");
              }}
              className="w-full px-6 py-3 rounded-xl bg-gray-100 dark:bg-neutral-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-neutral-600 font-medium transition-all"
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Races Grid */}
      <div className="space-y-6">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
              <p className="mt-4 text-gray-400">Loading races...</p>
            </div>
          </div>
        ) : races.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🏁</div>
            <h3 className="text-xl font-semibold text-white mb-2">
              No races found
            </h3>
            <p className="text-gray-400">
              Try adjusting your filters or search terms
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence>
              {races.map((r) => (
                <RaceCard key={r._id} race={r} />
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Filter Modal */}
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
                    Filter Races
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

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Status
                    </label>
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="w-full rounded-xl border border-gray-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 px-4 py-3 text-gray-900 dark:text-white"
                    >
                      <option value="">All Status</option>
                      {statuses.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="mt-6 flex gap-3">
                  <button
                    onClick={() => {
                      setCategoryFilter("");
                      setStatusFilter("");
                      setSearch("");
                      setShowFilterModal(false);
                    }}
                    className="flex-1 px-4 py-3 rounded-xl border border-gray-300 dark:border-neutral-600 text-gray-700 dark:text-gray-300"
                  >
                    Reset
                  </button>
                  <button
                    onClick={() => setShowFilterModal(false)}
                    className="flex-1 px-4 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white"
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
        {showRatingModal && activeRace && (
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
                    Rate Race Event
                  </h3>
                  <button
                    onClick={() => setShowRatingModal(false)}
                    className="p-2 rounded-full bg-gray-100 dark:bg-neutral-700 hover:bg-gray-200 dark:hover:bg-neutral-600 transition-colors"
                  >
                    <X className="w-6 h-6 text-gray-600 dark:text-gray-300" />
                  </button>
                </div>

                <div className="mb-6 p-4 bg-gray-50 dark:bg-neutral-700 rounded-2xl">
                  <div className="flex items-start gap-3">
                    <img
                      src={activeRace.banner || "/images/default-race.jpg"}
                      alt={activeRace.name}
                      className="w-16 h-16 rounded-xl object-cover"
                    />
                    <div className="flex-1">
                      <h4 className="font-bold font-bebas tracking-wider text-lg text-gray-900 dark:text-white">
                        {activeRace.name}
                      </h4>
                      <p className="text-sm text-gray-600 dark:text-gray-300">
                        {activeRace.trackName} • {activeRace.location}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <Star className="w-4 h-4 text-yellow-500 fill-current" />
                        <span className="text-sm text-gray-600 dark:text-gray-300">
                          {activeRace.averageRating !== null &&
                          activeRace.averageRating !== undefined
                            ? Number(activeRace.averageRating).toFixed(1)
                            : "No ratings"}{" "}
                          ({activeRace.totalRatings || 0} ratings)
                        </span>
                      </div>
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
                      {ratingValue === 1 && "Poor organization"}
                      {ratingValue === 2 && "Below expectations"}
                      {ratingValue === 3 && "Average event"}
                      {ratingValue === 4 && "Great race"}
                      {ratingValue === 5 && "Outstanding event"}
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Comment (Optional)
                    </label>
                    <textarea
                      value={ratingComment}
                      onChange={(e) => setRatingComment(e.target.value)}
                      placeholder="Share your thoughts about this race event..."
                      className="w-full rounded-xl border border-gray-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 p-4 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all resize-none"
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
                      className="flex-1 flex items-center gap-5 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-4 py-3 rounded-xl font-medium"
                    >
                      {submittingRating ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>{" "}
                          Submitting...
                        </>
                      ) : (
                        <>
                          <Star className="w-4 h-4" /> Submit Rating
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

export default EventRating;
