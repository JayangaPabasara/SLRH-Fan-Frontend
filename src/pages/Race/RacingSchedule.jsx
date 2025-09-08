import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Calendar,
  MapPin,
  Filter,
  ChevronDown,
  Flag,
  SearchX,
  X,
  Layers,
  SunSnow,
} from "lucide-react";
import { raceAPI } from "../../utils/api";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { MdArrowOutward } from "react-icons/md";
import { CalendarClock } from "lucide-react";

import NavBar from "../../components/layout/NavBar";
import Footer from "../../components/layout/Footer";
import Header from "../../components/layout/Header";
import StyleCard from "../../components/common/StyleCard";
import HeaderImage from "../../assets/images/racingScheduleHeader.jpg";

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

const pad = (n) => String(n).padStart(2, "0");

const RacingSchedule = () => {
  const navigate = useNavigate();
  const [nextRace, setNextRace] = useState(null);
  const [remain, setRemain] = useState({ d: 0, h: 0, m: 0, s: 0 });
  const [email, setEmail] = useState("");
  const [notifyLoading, setNotifyLoading] = useState(false);
  const intervalRef = useRef(null);

  const [races, setRaces] = useState([]);
  const [filteredRaces, setFilteredRaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter states
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("");
  const [selectedSeason, setSelectedSeason] = useState("");
  const [selectedDate, setSelectedDate] = useState("");

  // Filter options
  const [categories, setCategories] = useState([]);
  const [locations, setLocations] = useState([]);
  const [seasons, setSeasons] = useState([]);

  // Dropdown states
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [showLocationDropdown, setShowLocationDropdown] = useState(false);
  const [showSeasonDropdown, setShowSeasonDropdown] = useState(false);

  const [showFilterModal, setShowFilterModal] = useState(false);

  useEffect(() => {
    fetchRaces();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [races, selectedCategory, selectedLocation, selectedSeason, selectedDate]);

  useEffect(() => {
    const raw = localStorage.getItem("slrhUser");
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        setEmail(parsed?.email || parsed);
      } catch {
        setEmail(raw);
      }
    }
  }, []);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await raceAPI.getAllRaces();
        const all = Array.isArray(res.data) ? res.data : [];

        const now = new Date();
        const future = all
          .map((r) => {
            const fullDate = new Date(
              `${r.date.split("T")[0]}T${r.startTime || "00:00"}:00`
            );
            return { ...r, fullDate };
          })
          .filter((r) => r.fullDate >= now)
          .sort((a, b) => a.fullDate - b.fullDate);

        setNextRace(future.length ? future[0] : null);
      } catch (err) {
        console.error("Failed to load races:", err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  useEffect(() => {
    if (!nextRace?.fullDate) return;

    setRemain(computeRemaining(nextRace.fullDate));

    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      setRemain(computeRemaining(nextRace.fullDate));
    }, 1000);

    return () => clearInterval(intervalRef.current);
  }, [nextRace]);

  const handleNotify = async () => {
    if (!email || !/\S+@\S+\.\S+/.test(email)) {
      toast.error("Enter a valid email.");
      return;
    }
    if (!nextRace) return;

    setNotifyLoading(true);
    try {
      const payload = {
        email,
        raceId: nextRace._id || nextRace.id,
      };
      await raceAPI.notify(payload);

      toast.success("We will notify you 30 minutes before the race!");
      localStorage.setItem("slrhUser", JSON.stringify({ email }));
    } catch (err) {
      console.error("Notify error:", err);
      toast.error("Failed to schedule notification.");
    } finally {
      setNotifyLoading(false);
    }
  };

  const handleGoToRace = () => {
    if (!nextRace) return;
    navigate(`/racing/event/${nextRace._id || nextRace.id}`);
  };

  const fetchRaces = async () => {
    try {
      setLoading(true);
      const response = await raceAPI.getAllRaces();
      const raceData = response.data || response;

      if (Array.isArray(raceData)) {
        const now = new Date();
        const upcomingRaces = raceData.filter((race) => {
          const raceDate = new Date(race.date);
          return raceDate >= now;
        });

        const sortedRaces = upcomingRaces.sort(
          (a, b) => new Date(a.date) - new Date(b.date)
        );
        setRaces(sortedRaces);

        const uniqueCategories = [
          ...new Set(sortedRaces.map((r) => r.category)),
        ].filter(Boolean);
        const uniqueLocations = [
          ...new Set(sortedRaces.map((r) => r.location)),
        ].filter(Boolean);
        const uniqueSeasons = [
          ...new Set(sortedRaces.map((r) => r.season)),
        ].filter(Boolean);

        setCategories(uniqueCategories);
        setLocations(uniqueLocations);
        setSeasons(uniqueSeasons);
      }
    } catch (err) {
      setError("Failed to fetch races");
      console.error("Error fetching races:", err);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = races;

    if (selectedCategory)
      filtered = filtered.filter((r) => r.category === selectedCategory);
    if (selectedLocation)
      filtered = filtered.filter((r) => r.location === selectedLocation);
    if (selectedSeason)
      filtered = filtered.filter((r) => r.season === selectedSeason);

    if (selectedDate) {
      const filterDate = new Date(selectedDate);
      filtered = filtered.filter((r) => {
        const raceDate = new Date(r.date);
        return raceDate.toDateString() === filterDate.toDateString();
      });
    }

    setFilteredRaces(filtered);
  };

  const clearFilters = () => {
    setSelectedCategory("");
    setSelectedLocation("");
    setSelectedSeason("");
    setSelectedDate("");
  };

  const closeAllDropdowns = () => {
    setShowCategoryDropdown(false);
    setShowLocationDropdown(false);
    setShowSeasonDropdown(false);
  };

  const FilterDropdown = ({
    title,
    options,
    selected,
    onSelect,
    show,
    onToggle,
  }) => (
    <div className="relative">
      <button
        onClick={onToggle}
        className="flex items-center justify-between w-full px-4 py-2 bg-white/10 backdrop-blur-md border border-white/20 text-white hover:bg-white/20 transition-all duration-300 ease-in-out transform hover:scale-105"
      >
        <span className="font-medium">{selected || title}</span>
        <ChevronDown
          className={`w-4 h-4 transform transition-all duration-300 ${
            show ? "rotate-180" : ""
          }`}
        />
      </button>

      {show && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white/10 backdrop-blur-xl border border-white/20 shadow-xl z-50 max-h-60 overflow-y-auto animate-in slide-in-from-top-2 duration-200">
          <button
            onClick={() => {
              onSelect("");
              onToggle();
            }}
            className="w-full px-4 py-2 text-left text-white hover:bg-white/20 transition-all duration-200"
          >
            All {title}s
          </button>
          {options.map((option) => (
            <button
              key={option}
              onClick={() => {
                onSelect(option);
                onToggle();
              }}
              className="w-full px-4 py-2 text-left text-white hover:bg-white/20 transition-all duration-200"
            >
              {option}
            </button>
          ))}
        </div>
      )}
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-900 p-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-400"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-neutral-900 p-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center text-red-400 py-12">
            <p className="text-xl">{error}</p>
            <button
              onClick={fetchRaces}
              className="mt-4 px-6 py-2 bg-cyan-400 text-neutral-900 font-semibold hover:bg-cyan-300 transition-colors duration-200"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <NavBar />
      <Header
        backgroundImage={HeaderImage}
        title="Upcoming Racing Events in Sri Lanka"
        subtitle="Get ready for an adrenaline-pumping season!"
      />
      <div
        className="min-h-screen bg-neutral-900 p-4"
        onClick={closeAllDropdowns}
      >
        <div className="max-w-7xl mx-auto">
          {/* Racing */}
          <div className="max-w-6xl mx-auto sm:px-6 py-8">
            <div className="flex items-center gap-3">
              <CalendarClock className="w-5 h-5 -mt-5 text-orange-400" />
              <h2 className="text-2xl font-bebas text-white tracking-wider font-bold mb-3">
                Next Race
              </h2>
            </div>

            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-cyan-500/5 pointer-events-none rounded-tl-3xl rounded-br-3xl" />

              {/* Card wrapper */}
              <div className="relative border border-white/30 rounded-tl-3xl rounded-br-3xl bg-neutral-900 p-6 flex flex-col sm:flex-row gap-[5px]">
                {/* Arrow - Mobile only */}
                <motion.button
                  onClick={handleGoToRace}
                  whileHover={{ scale: 1.1 }}
                  className="absolute top-4 right-4 sm:hidden"
                >
                  <MdArrowOutward className="text-cyan-400 text-6xl cursor-pointer" />
                </motion.button>

                {/* Timer Column */}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-3">
                    <motion.div
                      animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                      className="w-3 h-3 rounded-full bg-[#00FFFC]"
                    />
                    <span className="font-bebas text-white">Countdown To</span>
                  </div>

                  <div className="text-[#00FFFC] font-bebas text-2xl mb-1">
                    {loading
                      ? "Loading..."
                      : nextRace?.name ?? "No races found"}
                  </div>

                  {/* Date */}
                  {nextRace?.fullDate && (
                    <div className="text-gray-400 text-sm mb-4">
                      {nextRace.fullDate.toDateString()}
                    </div>
                  )}

                  {/* Countdown */}
                  <div className="flex gap-6">
                    {["d", "h", "m", "s"].map((key, i) => (
                      <div key={i} className="flex flex-col items-center">
                        <AnimatePresence mode="popLayout">
                          <motion.div
                            key={remain[key]}
                            initial={{ y: -10, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: 10, opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            className="text-4xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent"
                          >
                            {pad(remain[key])}
                          </motion.div>
                        </AnimatePresence>
                        <div className="text-xs text-gray-400 uppercase">
                          {key === "d"
                            ? "Days"
                            : key === "h"
                            ? "Hours"
                            : key === "m"
                            ? "Mins"
                            : "Secs"}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="hidden sm:block w-px bg-[#00FFFC]" />

                {/* Email + Notify Column */}
                <div className="flex-1 lg:mt-5 lg:ml-15 sm:ml-0 sm:mt-0">
                  <div className="relative">
                    <input
                      type="email"
                      placeholder="Enter Your Email..."
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-white/10 placeholder-gray-400 text-white px-4 py-3 rounded-full outline-none focus:ring-2 focus:ring-cyan-300"
                    />

                    <div className="mt-4 flex items-center gap-4">
                      <button
                        onClick={handleNotify}
                        disabled={notifyLoading}
                        className="px-6 w-full py-3 bg-cyan-400 text-black font-bold uppercase rounded-full shadow hover:scale-105 transform transition"
                      >
                        {notifyLoading ? "Scheduling..." : "Notify Me"}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Arrow Column - Desktop only */}
                <div className="flex-1 hidden sm:flex items-center justify-center">
                  <motion.button
                    onClick={handleGoToRace}
                    whileHover={{ scale: 1.1 }}
                  >
                    <MdArrowOutward className="text-cyan-400 cursor-pointer lg:ml-50 sm:ml-0 text-9xl" />
                  </motion.button>
                </div>
              </div>
            </div>
          </div>
          <div className="m-auto max-w-6xl sm:px-6 pb-8">
            <div className="mb-3 flex items-center gap-3">
              <Flag className="w-5 h-5 text-orange-400" />
              <h2 className="text-2xl font-bebas text-white tracking-wider font-bold">
                UPCOMING RACES
              </h2>
            </div>

            {/* Small screen filter button */}
            <div className="flex md:hidden mb-6">
              <button
                onClick={() => setShowFilterModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-white/10 text-white rounded-xl backdrop-blur-sm hover:bg-white/20 transition-colors"
              >
                <Filter className="w-5 h-5" />
                FILTER BY
              </button>
            </div>

            {/* Filter Bar - Desktop */}
            <div className="hidden md:block bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-6 mb-5 shadow-2xl transition-all duration-500 relative z-50">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center text-white">
                  <Filter className="w-5 h-5 mr-2" />
                  <span className="font-semibold text-lg">FILTER BY</span>
                </div>

                <div className="flex flex-wrap items-center gap-4 flex-1">
                  {/* Date Filter */}
                  <div className="flex items-center bg-white/10 backdrop-blur-md border border-white/20 px-3 py-2 hover:bg-white/20 transition-all duration-300">
                    <Calendar className="w-4 h-4 mr-2 text-gray-300" />
                    <input
                      type="date"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                      className="bg-transparent border-none outline-none text-white placeholder-gray-400"
                    />
                  </div>

                  {/* Category Filter */}
                  <div onClick={(e) => e.stopPropagation()}>
                    <FilterDropdown
                      title="CATEGORY"
                      options={categories}
                      selected={selectedCategory}
                      onSelect={setSelectedCategory}
                      show={showCategoryDropdown}
                      onToggle={() => {
                        setShowCategoryDropdown(!showCategoryDropdown);
                        setShowLocationDropdown(false);
                        setShowSeasonDropdown(false);
                      }}
                      dropdownClass="bg-white/20 backdrop-blur-xl border border-white/20 rounded-lg shadow-lg"
                    />
                  </div>

                  {/* Location Filter */}
                  <div onClick={(e) => e.stopPropagation()}>
                    <FilterDropdown
                      title="LOCATION"
                      options={locations}
                      selected={selectedLocation}
                      onSelect={setSelectedLocation}
                      show={showLocationDropdown}
                      onToggle={() => {
                        setShowLocationDropdown(!showLocationDropdown);
                        setShowCategoryDropdown(false);
                        setShowSeasonDropdown(false);
                      }}
                      dropdownClass="bg-white/20 backdrop-blur-xl border border-white/20 rounded-lg shadow-lg"
                    />
                  </div>

                  {/* Season Filter */}
                  <div onClick={(e) => e.stopPropagation()}>
                    <FilterDropdown
                      title="SEASON"
                      options={seasons}
                      selected={selectedSeason}
                      onSelect={setSelectedSeason}
                      show={showSeasonDropdown}
                      onToggle={() => {
                        setShowSeasonDropdown(!showSeasonDropdown);
                        setShowCategoryDropdown(false);
                        setShowLocationDropdown(false);
                      }}
                      dropdownClass="bg-white/20 backdrop-blur-xl border border-white/20 rounded-lg shadow-lg"
                    />
                  </div>

                  {/* Clear Filters */}
                  {(selectedCategory ||
                    selectedLocation ||
                    selectedSeason ||
                    selectedDate) && (
                    <button
                      onClick={clearFilters}
                      className="px-4 py-2 bg-red-500/80 backdrop-blur-sm text-white hover:bg-red-600 transition-all duration-300 transform hover:scale-105"
                    >
                      Clear All
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Race Cards */}
            {filteredRaces.length === 0 ? (
              <div className="text-center py-10">
                <div className="bg-gray-800/50 rounded-lg backdrop-blur-sm border border-gray-700 p-12 inline-block">
                  <SearchX className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                  <p className="text-gray-400 text-xl font-medium">
                    No upcoming races found matching your filters
                  </p>
                  {(selectedCategory ||
                    selectedLocation ||
                    selectedSeason ||
                    selectedDate) && (
                    <button
                      onClick={clearFilters}
                      className="mt-4 px-6 py-2 rounded-2xl bg-cyan-400 text-neutral-900 font-semibold hover:bg-cyan-300 transition-colors duration-200"
                    >
                      Clear Filters
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredRaces.map((race, index) => (
                  <StyleCard key={race._id} race={race} index={index} />
                ))}
              </div>
            )}

            {/* Filter Modal for small screens */}
            <AnimatePresence>
              {showFilterModal && (
                <motion.div
                  className="fixed inset-0 bg-black/70 z-50 flex justify-center items-center p-4"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <motion.div
                    className="bg-neutral-900 rounded-xl w-full max-w-md p-6 relative"
                    initial={{ scale: 0.9 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0.9 }}
                  >
                    <button
                      onClick={() => setShowFilterModal(false)}
                      className="absolute top-4 right-4 text-white"
                    >
                      <X className="w-6 h-6" />
                    </button>
                    <h3 className="text-xl font-bold text-white mb-4">
                      Filters
                    </h3>
                    {/* Date */}
                    <div className="flex items-center bg-white/10 backdrop-blur-md border border-white/20 px-3 py-2 rounded mb-3">
                      <Calendar className="w-4 h-4 mr-2 text-gray-300" />
                      <input
                        type="date"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className="bg-transparent border-none outline-none text-white placeholder-gray-400 w-full"
                      />
                    </div>
                    {/* Category */}
                    <div className="relative w-full mb-3">
                      <Layers className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white w-4 h-4 z-50" />
                      <select
                        className="w-full pl-10 pr-3 py-2 bg-white/10 text-white rounded backdrop-blur-sm appearance-none"
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                      >
                        <option value="">All Categories</option>
                        {categories.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Location */}
                    <div className="relative w-full mb-3">
                      <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white w-4 h-4 z-50" />
                      <select
                        className="w-full pl-10 pr-3 py-2 bg-white/10 text-white rounded backdrop-blur-sm appearance-none"
                        value={selectedLocation}
                        onChange={(e) => setSelectedLocation(e.target.value)}
                      >
                        <div className="bg-black">
                          {" "}
                          <option value="">All Locations</option>
                          {locations.map((l) => (
                            <option key={l} value={l}>
                              {l}
                            </option>
                          ))}
                        </div>
                      </select>
                    </div>
                    {/* Season */}
                    <div className="relative w-full mb-3">
                      <SunSnow className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white w-4 h-4 z-50" />
                      <select
                        className="w-full pl-10 pr-3 py-2 bg-white/10 text-white rounded backdrop-blur-sm appearance-none"
                        value={selectedSeason}
                        onChange={(e) => setSelectedSeason(e.target.value)}
                      >
                        <option value="">All Seasons</option>
                        {seasons.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex justify-between mt-4">
                      <button
                        onClick={clearFilters}
                        className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
                      >
                        Clear All
                      </button>
                      <button
                        onClick={() => setShowFilterModal(false)}
                        className="px-4 py-2 bg-cyan-400 text-neutral-900 rounded hover:bg-cyan-300 transition-colors"
                      >
                        Apply
                      </button>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default RacingSchedule;
