import React, { useEffect, useState, useMemo } from "react";
import Header from "../../components/layout/Header";
import { playersAPI } from "../../utils/api";
import { motion, AnimatePresence } from "framer-motion";
import {
  Star,
  Filter,
  X,
  Trophy,
  Calendar,
  Award,
  Heart,
  User,
} from "lucide-react";
import debounce from "../../utils/debounce";
import HeaderImage from "../../assets/images/PlayersHeader.jpg";
import NavBar from "../../components/layout/NavBar";
import Footer from "../../components/layout/Footer";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const PlayerCard = ({ player, onClick, onRate }) => {
  const navigate = useNavigate();

  const handleNavigate = () => {
    navigate(`/people/player/profile/${player._id}`);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -8, transition: { duration: 0.2 } }}
      className="bg-blue-500/10 rounded-2xl shadow-lg hover:shadow-2xl overflow-hidden group transition-all duration-300 border border-gray-100 dark:border-neutral-700"
    >
      {/* Card Image */}
      <div
        className="relative h-48 w-full overflow-hidden cursor-pointer"
        onClick={handleNavigate}
      >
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
          {player.teamName ||
            (player.team && player.team.teamName) ||
            "Independent"}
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
        <div className="flex-1 cursor-pointer" onClick={handleNavigate}>
          <h3 className="text-lg font-bold font-bebas tracking-wider text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-[#00FFFC] transition-colors">
            {player.name}
          </h3>
          <p className="text-sm font-montserrat text-gray-600 dark:text-gray-300 font-medium">
            {player.raceCategory}
          </p>
        </div>

        {/* Best Achievement */}
        <div className="mt-3 font-montserrat text-sm text-gray-700 dark:text-gray-300">
          {player.bestAchievements && player.bestAchievements.length
            ? String(player.bestAchievements[0]).replace(/[\[\]"]+/g, "")
            : "Rising talent in motorsports"}
        </div>

        {/* Stats + Rate Button */}
        <div className="mt-4 font-roboto pt-4 border-t border-gray-100 dark:border-neutral-700 flex items-center justify-between">
          <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
            <div className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {player.numberOfRacesParticipated || 0} Races
            </div>
            <div className="flex items-center gap-1">
              <Trophy className="w-3 h-3" />
              {player.numberOfTrophies || 0} Wins
            </div>
          </div>

          {/* Rate Button */}
          <button
            onClick={() => onRate(player)}
            className="ml-3 px-3 font-bebas tracking-wider py-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 text-white text-xs font-medium hover:scale-105 transition"
          >
            ⭐ Rate
          </button>
        </div>
      </div>
    </motion.div>
  );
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

const FilterModal = ({
  isOpen,
  onClose,
  filters,
  selectedTeam,
  selectedCategory,
  sort,
  onFilterChange,
}) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
      >
        <div
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          onClick={onClose}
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
                Filter Racers
              </h3>
              <button
                onClick={onClose}
                className="p-2 rounded-full bg-gray-100 dark:bg-neutral-700 hover:bg-gray-200 dark:hover:bg-neutral-600 transition-colors"
              >
                <X className="w-5 h-5 text-white hover:text-red-500 cursor-pointer" />
              </button>
            </div>

            <div className="space-y-4 font-roboto">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Team
                </label>
                <select
                  value={selectedTeam}
                  onChange={(e) => onFilterChange("team", e.target.value)}
                  className="w-full rounded-xl border border-gray-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 px-4 py-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">All Teams</option>
                  {filters.teams.map((t) => (
                    <option key={t._id} value={t._id}>
                      {t.teamName}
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
                  onChange={(e) => onFilterChange("category", e.target.value)}
                  className="w-full rounded-xl border border-gray-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 px-4 py-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">All Categories</option>
                  {filters.categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Sort By
                </label>
                <select
                  value={sort}
                  onChange={(e) => onFilterChange("sort", e.target.value)}
                  className="w-full rounded-xl border border-gray-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 px-4 py-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="featuredDesc">Featured</option>
                  <option value="ratingDesc">Top Rated</option>
                  <option value="nameAsc">Name A–Z</option>
                  <option value="nameDesc">Name Z–A</option>
                  <option value="newest">Newest</option>
                </select>
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => {
                  onFilterChange("reset");
                  onClose();
                }}
                className="flex-1 px-4 font-bebas tracking-wider py-3 rounded-xl border border-gray-300 dark:border-neutral-600 text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-50 dark:hover:bg-neutral-700 transition-colors"
              >
                Reset All
              </button>
              <button
                onClick={onClose}
                className="flex-1 px-4 font-bebas tracking-wider py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-medium hover:from-blue-700 hover:to-purple-700 transition-all duration-200"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

const DriversAndRiders = () => {
  const [players, setPlayers] = useState([]);
  const [filters, setFilters] = useState({
    teams: [],
    categories: [],
    featured: [],
  });
  const navigate = useNavigate();
  const [selectedTeam, setSelectedTeam] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit] = useState(12);
  const [loading, setLoading] = useState(false);
  const [meta, setMeta] = useState({});
  const [sort, setSort] = useState("featuredDesc");

  // Modal state
  const [activePlayer, setActivePlayer] = useState(null);
  const [ratingValue, setRatingValue] = useState(5);
  const [ratingComment, setRatingComment] = useState("");
  const [submittingRating, setSubmittingRating] = useState(false);
  const [showFilterModal, setShowFilterModal] = useState(false);

  // Load filters once
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await playersAPI.getPublicFilters();
        if (!mounted) return;
        setFilters(res.data);
      } catch (err) {
        console.error("Error loading filters", err);
      }
    })();
    return () => (mounted = false);
  }, []);

  // Fetch players
  const fetchPlayers = async ({ page = 1, append = false } = {}) => {
    setLoading(true);
    try {
      const params = {
        page,
        limit,
        team: selectedTeam,
        category: selectedCategory,
        search,
        sort,
      };
      const res = await playersAPI.getPublicPlayers(params);
      console.log("fetchPlayers", res);
      if (append) {
        setPlayers((p) => [...p, ...res.data]);
      } else {
        setPlayers(res.data);
      }
      setMeta(res.meta || {});
    } catch (err) {
      console.error("fetchPlayers error", err);
    } finally {
      setLoading(false);
    }
  };

  const debouncedFetch = useMemo(
    () =>
      debounce((opts) => {
        fetchPlayers(opts);
      }, 350),
    [selectedTeam, selectedCategory, sort, search]
  );

  useEffect(() => {
    setPage(1);
    debouncedFetch({ page: 1, append: false });
    return () => debouncedFetch.cancel();
  }, [selectedTeam, selectedCategory, search, sort, debouncedFetch]);

  // Load more
  const loadMore = () => {
    const next = page + 1;
    setPage(next);
    fetchPlayers({ page: next, append: true });
  };

  // handle opening player details
  const openPlayer = async (player) => {
    try {
      // optionally fetch fresh details
      const res = await playersAPI.getPublicPlayerById(player._id);
      setActivePlayer(res.data);
      setRatingValue(
        res.data.ratingSummary?.ratingAvg
          ? Math.round(res.data.ratingSummary.ratingAvg)
          : 5
      );
      setRatingComment("");
    } catch (err) {
      console.error("openPlayer failed", err);
      // fallback to shallow object
      setActivePlayer(player);
      setRatingValue(player.ratingAvg ? Math.round(player.ratingAvg) : 5);
      setRatingComment("");
    }
  };

  const closeModal = () => {
    setActivePlayer(null);
  };

  const handleFilterChange = (type, value) => {
    switch (type) {
      case "team":
        setSelectedTeam(value);
        break;
      case "category":
        setSelectedCategory(value);
        break;
      case "sort":
        setSort(value);
        break;
      case "reset":
        setSelectedTeam("");
        setSelectedCategory("");
        setSearch("");
        setSort("featuredDesc");
        break;
      default:
        break;
    }
  };

  // submit rating
  const submitRating = async () => {
    if (!activePlayer) return;
    setSubmittingRating(true);

    try {
      const payload = {
        rating: ratingValue,
        comment: ratingComment,
      };

      const res = await playersAPI.addPublicRating(activePlayer._id, payload);

      // update local player rating
      setActivePlayer((prev) =>
        prev
          ? {
              ...prev,
              ratingSummary: {
                ratingAvg: res.data.ratingAvg,
                ratingCount: res.data.ratingCount,
              },
            }
          : prev
      );

      fetchPlayers({ page: 1, append: false });
      toast.success("Thanks — your vote has been recorded!");
      closeModal();
    } catch (err) {
      console.error("submitRating", err);
      if (
        err.response?.status === 401 &&
        err.response?.data?.message === "Access denied. No token provided."
      ) {
        navigate("/login");
        toast.error("You must be logged in to submit a rating.");
      } else {
        toast.error("Error submitting rating. Try again.");
      }
    } finally {
      setSubmittingRating(false);
    }
  };

  return (
    <>
      <NavBar />
      <div className="min-h-screen mt-18 bg-neutral-900">
        <Header
          backgroundImage={HeaderImage}
          title="Meet the Racers of Sri Lanka"
          subtitle="Browse the database of licensed riders and drivers competing in official SLRH events."
        />

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 relative pb-12">
          {/* Filters - Desktop */}
          <section className="hidden md:block bg-white dark:bg-neutral-800 rounded-3xl p-6 shadow-xl border border-gray-200 dark:border-neutral-700 backdrop-blur-sm">
            <div className="flex flex-col lg:flex-row lg:items-center gap-4">
              <div className="flex-1 font-roboto grid grid-cols-1 sm:grid-cols-3 gap-4">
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
                    {filters.teams.map((t) => (
                      <option key={t._id} value={t._id}>
                        {t.teamName}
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
                    {filters.categories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Sort By
                  </label>
                  <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                    className="w-full rounded-xl border border-gray-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 px-4 py-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                  >
                    <option value="featuredDesc">Featured</option>
                    <option value="ratingDesc">Top Rated</option>
                    <option value="nameAsc">Name A–Z</option>
                    <option value="nameDesc">Name Z–A</option>
                    <option value="newest">Newest</option>
                  </select>
                </div>
              </div>

              <div className="flex items-end font-roboto gap-3 w-full lg:w-auto">
                <div className="flex-1 lg:w-80 space-y-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Search
                  </label>
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search rider / driver name..."
                    className="w-full rounded-xl border border-gray-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 px-4 py-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                  />
                </div>
                <button
                  onClick={() => {
                    setSelectedTeam("");
                    setSelectedCategory("");
                    setSearch("");
                    setSort("featuredDesc");
                  }}
                  className="px-6 py-3 rounded-xl bg-gray-100 dark:bg-neutral-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-neutral-600 font-medium transition-all"
                >
                  Reset
                </button>
              </div>
            </div>
          </section>

          {/* Mobile Filter Button */}
          <section className="md:hidden mb-6">
            <div className="flex items-center font-roboto gap-3">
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
                  placeholder="Search racers..."
                  className="w-full rounded-2xl border border-gray-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 px-4 py-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                />
              </div>
            </div>
          </section>

          {/* Active Filters Display */}
          {(selectedTeam || selectedCategory || search) && (
            <section className="mb-6">
              <div className="flex mt-3 items-center gap-2 flex-wrap">
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  Active filters:
                </span>
                {selectedTeam && (
                  <span className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-3 py-1 rounded-full text-xs font-medium">
                    {filters.teams.find((t) => t._id === selectedTeam)
                      ?.teamName || selectedTeam}
                  </span>
                )}
                {selectedCategory && (
                  <span className="bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200 px-3 py-1 rounded-full text-xs font-medium">
                    {selectedCategory}
                  </span>
                )}
                {search && (
                  <span className="bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 px-3 py-1 rounded-full text-xs font-medium">
                    "{search}"
                  </span>
                )}
              </div>
            </section>
          )}

          {/* Players grid */}
          <section className="mt-8">
            {loading && players.length === 0 ? (
              <div className="flex items-center justify-center py-20">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="mt-4 text-gray-600 dark:text-gray-400">
                    Loading racers...
                  </p>
                </div>
              </div>
            ) : players.length === 0 ? (
              <div className="text-center py-20">
                <div className="text-6xl mb-4">🏁</div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  No racers found
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Try adjusting your filters or search terms
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                <AnimatePresence>
                  {players.map((player) => (
                    <PlayerCard
                      key={player._id}
                      player={player}
                      onClick={openPlayer}
                      onRate={openPlayer}
                    />
                  ))}
                </AnimatePresence>
              </div>
            )}

            <div className="mt-8 flex items-center justify-center">
              {loading && players.length > 0 ? (
                <div className="py-6">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
              ) : meta && meta.total > players.length ? (
                <button
                  onClick={loadMore}
                  className="px-8 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-medium hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                  Load More Racers
                </button>
              ) : players.length > 0 ? (
                <div className="text-sm font-roboto text-gray-500 dark:text-gray-400 bg-white dark:bg-neutral-800 px-4 py-2 rounded-full border border-gray-200 dark:border-neutral-700">
                  You've seen all {players.length} racers
                </div>
              ) : null}
            </div>
          </section>

          {/* Info section */}
          <section className="mt-16 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-neutral-800 dark:to-neutral-900 rounded-3xl p-8 text-center shadow-lg border border-gray-200 dark:border-neutral-700">
            <div className="text-4xl mb-4">⭐</div>
            <h2 className="text-2xl font-bold font-bebas tracking-wider text-gray-900 dark:text-white mb-4">
              Rate Your Favorite Racers
            </h2>
            <p className="text-gray-600 font-montserrat dark:text-gray-300 max-w-3xl mx-auto leading-relaxed">
              Each driver and rider has a rating based on race performance and
              fan votes. Support your favorites by clicking on their profile and
              giving them a rating. Your vote helps showcase the best talent in
              Sri Lankan motorsports!
            </p>
          </section>
        </main>

        {/* Filter - Mobile */}
        <FilterModal
          isOpen={showFilterModal}
          onClose={() => setShowFilterModal(false)}
          filters={filters}
          selectedTeam={selectedTeam}
          selectedCategory={selectedCategory}
          sort={sort}
          onFilterChange={handleFilterChange}
        />

        {/* Player Detail Modal */}
        <AnimatePresence>
          {activePlayer && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
            >
              <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={closeModal}
                aria-hidden="true"
              />

              <motion.div
                initial={{ y: 50, scale: 0.95, opacity: 0 }}
                animate={{ y: 0, scale: 1, opacity: 1 }}
                exit={{ y: 50, scale: 0.95, opacity: 0 }}
                className="relative bg-white dark:bg-neutral-800 max-w-4xl w-full max-h-[90vh] rounded-3xl shadow-2xl overflow-auto scrollbar-hide border border-gray-200 dark:border-neutral-700"
              >
                <div className="sticky top-0 bg-white dark:bg-neutral-800 p-6 border-b border-gray-200 dark:border-neutral-700 z-10">
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bebas tracking-wider font-bold text-gray-900 dark:text-white">
                      Racer Profile
                    </h2>
                    <button
                      onClick={closeModal}
                      className="p-2 rounded-full bg-gray-100 dark:bg-neutral-700 hover:bg-gray-200 dark:hover:bg-neutral-600 transition-colors"
                    >
                      <X className="w-6 h-6 text-white hover:text-red-500 cursor-pointer" />
                    </button>
                  </div>
                </div>

                <div className="p-6">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column - Profile */}
                    <div className="lg:col-span-1">
                      <div className="sticky top-6">
                        <div className="relative">
                          <img
                            src={
                              activePlayer.profilePicture ||
                              "/images/default-profile.png"
                            }
                            alt={activePlayer.name}
                            className="w-full h-80 object-cover rounded-2xl shadow-lg"
                            onError={(e) => {
                              e.target.src = "/images/default-profile.png";
                            }}
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent rounded-2xl" />
                        </div>

                        <div className="mt-6 text-center">
                          <div className="inline-block font-bebas tracking-wider bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-full text-sm font-medium mb-3">
                            {activePlayer.teamName ||
                              (activePlayer.team &&
                                activePlayer.team.teamName) ||
                              "Independent"}
                          </div>
                          <h3 className="text-3xl font-bold font-bebas tracking-wider text-gray-900 dark:text-white mb-2">
                            {activePlayer.name}
                          </h3>
                          <p className="text-lg font-montserrat text-gray-600 dark:text-gray-300 font-medium mb-4">
                            {activePlayer.raceCategory}
                          </p>

                          <div className="bg-gray-50 dark:bg-neutral-700 rounded-2xl p-4">
                            <div className="flex items-center justify-center mb-2">
                              <RatingStars
                                value={Math.round(
                                  activePlayer.ratingSummary?.ratingAvg ||
                                    activePlayer.ratingAvg ||
                                    0
                                )}
                              />
                            </div>
                            <div className="text-sm font-roboto text-gray-600 dark:text-gray-400">
                              {activePlayer.ratingSummary?.ratingCount ||
                                activePlayer.ratingCount ||
                                0}{" "}
                              fan votes
                            </div>
                          </div>

                          <div className="mt-6 font-roboto grid grid-cols-2 gap-4">
                            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-3 text-center">
                              <div className="flex items-center justify-center mb-1">
                                <Calendar className="w-4 h-4 text-blue-600" />
                              </div>
                              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                                {activePlayer.numberOfRacesParticipated || 0}
                              </div>
                              <div className="text-xs text-gray-600 dark:text-gray-400">
                                Races
                              </div>
                            </div>
                            <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-xl p-3 text-center">
                              <div className="flex items-center justify-center mb-1">
                                <Trophy className="w-4 h-4 text-yellow-600" />
                              </div>
                              <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
                                {activePlayer.numberOfTrophies || 0}
                              </div>
                              <div className="text-xs text-gray-600 dark:text-gray-400">
                                Trophies
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Right Column - Details and Rating */}
                    <div className="lg:col-span-2 space-y-8">
                      {/* Achievements */}
                      <div>
                        <div className="flex items-center gap-2 mb-4">
                          <Award className="w-5 h-5 text-yellow-600" />
                          <h4 className="text-xl font-montserrat font-bold text-gray-900 dark:text-white">
                            Best Achievements
                          </h4>
                        </div>
                        <div className="bg-gray-50 dark:bg-neutral-700 rounded-2xl p-6">
                          {activePlayer.bestAchievements &&
                          activePlayer.bestAchievements.length ? (
                            <ul className="space-y-3">
                              {activePlayer.bestAchievements.map(
                                (achievement, i) => (
                                  <li
                                    key={i}
                                    className="flex items-start gap-3"
                                  >
                                    <div className="w-2 h-2 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full mt-2 flex-shrink-0"></div>
                                    <span className="text-gray-700 font-roboto dark:text-gray-300">
                                      {String(achievement).replace(
                                        /[\[\]"]+/g,
                                        ""
                                      )}
                                    </span>
                                  </li>
                                )
                              )}
                            </ul>
                          ) : (
                            <div className="text-center py-8">
                              <Trophy className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                              <p className="text-gray-500 dark:text-gray-400">
                                No achievements listed yet. This racer is
                                building their legacy!
                              </p>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Fan Ratings */}
                      <div>
                        <div className="flex items-center gap-2 mb-4">
                          <Heart className="w-5 h-5 text-red-500" />
                          <h4 className="text-xl font-montserrat font-bold text-gray-900 dark:text-white">
                            Fan Reviews
                          </h4>
                        </div>
                        <div className="bg-gray-50 font-roboto dark:bg-neutral-700 rounded-2xl p-6 max-h-60 overflow-auto scrollbar-hide">
                          {activePlayer.ratings &&
                          activePlayer.ratings.length ? (
                            <div className="space-y-4">
                              {activePlayer.ratings
                                .slice(0, 10)
                                .map((rating, idx) => (
                                  <div
                                    key={idx}
                                    className="bg-white dark:bg-neutral-800 rounded-xl p-4 border border-gray-200 dark:border-neutral-600"
                                  >
                                    <div className="flex items-center justify-between mb-2">
                                      <div className="flex items-center gap-3">
                                        {rating.fan?.profilePicture ? (
                                          <img
                                            src={rating.fan.profilePicture}
                                            alt={rating.fan?.name || "Fan"}
                                            className="w-8 h-8 rounded-full object-cover"
                                            onError={(e) => {
                                              e.currentTarget.style.display =
                                                "none";
                                              e.currentTarget.nextSibling.style.display =
                                                "flex";
                                            }}
                                          />
                                        ) : (
                                          <div className="w-8 h-8 rounded-full bg-neutral-700 flex items-center justify-center">
                                            <User className="w-5 h-5 text-white" />
                                          </div>
                                        )}

                                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                                          {rating.fan?.name || "Anonymous Fan"}
                                        </span>
                                      </div>
                                      <div className="text-xs text-gray-400">
                                        {new Date(
                                          rating.createdAt
                                        ).toLocaleDateString()}
                                      </div>
                                    </div>
                                    <RatingStars value={rating.rating} />
                                    {rating.comment && (
                                      <p className="text-sm text-gray-600 dark:text-gray-300 italic mt-2">
                                        "{rating.comment}"
                                      </p>
                                    )}
                                  </div>
                                ))}
                            </div>
                          ) : (
                            <div className="text-center py-8">
                              <Star className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                              <p className="text-gray-500 dark:text-gray-400">
                                No ratings yet. Be the first to rate this racer!
                              </p>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Rating Form */}
                      <div>
                        <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-2xl p-6 border border-blue-200 dark:border-blue-800">
                          <h4 className="text-xl font-bold font-montserrat text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                            <Star className="w-5 h-5 text-yellow-500" />
                            Rate This Racer
                          </h4>

                          <div className="space-y-4 font-roboto">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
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
                                onChange={(e) =>
                                  setRatingComment(e.target.value)
                                }
                                placeholder="Share your thoughts about this racer's performance..."
                                className="w-full rounded-xl border border-gray-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 p-4 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all resize-none"
                                rows={4}
                              />
                            </div>

                            <div className="flex gap-3 pt-2">
                              <button
                                onClick={submitRating}
                                disabled={submittingRating}
                                className="flex-1 bg-gradient-to-r font-bebas tracking-wider from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl font-medium hover:from-blue-700 hover:to-purple-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transform hover:scale-105 flex items-center justify-center gap-2"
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
                              <button
                                onClick={closeModal}
                                className="px-6 py-3 font-bebas tracking-wider rounded-xl border border-gray-300 dark:border-neutral-600 text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-50 dark:hover:bg-neutral-700 transition-all"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <Footer />
    </>
  );
};

export default DriversAndRiders;
