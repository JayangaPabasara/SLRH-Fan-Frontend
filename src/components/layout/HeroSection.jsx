import React, { useState, useEffect } from "react";
import {
  Calendar,
  MapPin,
  Clock,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { raceAPI } from "../../utils/api";

const HeroSection = () => {
  const [races, setRaces] = useState([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [loading, setLoading] = useState(true);
  const [autoPlay, setAutoPlay] = useState(true);
  const navigate = useNavigate();

  // Fetch races
  useEffect(() => {
    const fetchRaces = async () => {
      try {
        setLoading(true);

        const response = await raceAPI.getAllRaces();
        const allRaces = Array.isArray(response)
          ? response
          : response.data || [];

        const now = new Date();

        const upcomingRaces = allRaces
          .filter((race) => new Date(race.date) >= now)
          .sort((a, b) => new Date(a.date) - new Date(b.date));

        const displayRaces =
          upcomingRaces.length > 0
            ? upcomingRaces.slice(0, 5)
            : allRaces
                .sort((a, b) => new Date(b.date) - new Date(a.date))
                .slice(0, 3);

        setRaces(displayRaces);
      } catch (error) {
        console.error("Error fetching races:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchRaces();
  }, []);

  // Auto slide
  useEffect(() => {
    if (!autoPlay || races.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % races.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [autoPlay, races.length]);

  const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

  const formatTime = (timeString) => {
    if (!timeString) return "";
    const [hours, minutes] = timeString.split(":");
    const time = new Date();
    time.setHours(parseInt(hours), parseInt(minutes));
    return time.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  const getTimeUntilRace = (raceDate, startTime) => {
    const now = new Date();
    const raceDateTime = new Date(raceDate);
    if (startTime) {
      const [hours, minutes] = startTime.split(":");
      raceDateTime.setHours(parseInt(hours), parseInt(minutes));
    }

    const diff = raceDateTime - now;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days > 0) return `${days} days to go`;
    if (days === 0) return "Race day!";
    return "Race completed";
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % races.length);
    setAutoPlay(false);
    setTimeout(() => setAutoPlay(true), 10000);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + races.length) % races.length);
    setAutoPlay(false);
    setTimeout(() => setAutoPlay(true), 10000);
  };

  if (loading) {
    return (
      <div className="relative h-screen bg-gradient-to-br from-gray-900 to-black flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (races.length === 0) {
    return (
      <div className="h-screen flex items-center justify-center text-white">
        No race data available
      </div>
    );
  }

  const currentRace = races[currentSlide];

  return (
    <div className="relative h-screen bg-black overflow-hidden">
      {/* Background */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-all duration-1000"
        style={{
          backgroundImage: `url(${
            currentRace.banner ||
            "https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=1920&h=1080"
          })`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 h-full flex items-center">
        <div className="container mx-auto px-6 lg:px-12">
          <div className="lg:w-2/3">
            {/* Date & Time */}
            <div className="flex items-center font-bebas tracking-widest space-x-4 mt-5">
              <div className="flex items-center space-x-2 text-blue-400 font-semibold">
                <Calendar className="w-5 h-5" />
                <span className="text-lg">{formatDate(currentRace.date)}</span>
              </div>
              <div className="flex items-center space-x-2 text-green-400 font-semibold">
                <Clock className="w-5 h-5" />
                <span className="text-lg">
                  {formatTime(currentRace.startTime)}
                </span>
              </div>
            </div>

            {/* Title */}
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-bebas font-extrabold text-white mb-6 leading-tight tracking-wide">
              {currentRace.name || "GRAND PRIX"}
            </h1>

            {/* Location */}
            <div className="flex items-center font-bebas tracking-wider space-x-3 mb-8">
              <MapPin className="w-6 h-6 text-red-400" />
              <div>
                <p className="text-2xl font-bold text-white">
                  {currentRace.trackName}
                </p>
                <p className="text-lg text-gray-300">{currentRace.location}</p>
              </div>
            </div>

            {/* Info Cards */}
            <div className="grid grid-cols-1 font-montserrat mb-5 md:grid-cols-3 gap-4">
              <div className="bg-black/40 backdrop-blur-sm rounded-lg p-4 border border-blue-500/30">
                <p className="text-blue-400 text-sm font-semibold">CATEGORY</p>
                <p className="text-white text-lg font-bold">
                  {currentRace.category}
                </p>
              </div>
              <div className="bg-black/40 backdrop-blur-sm rounded-lg p-4 border border-green-500/30">
                <p className="text-green-400 text-sm font-semibold">
                  PARTICIPANTS
                </p>
                <p className="text-white text-lg font-bold">
                  {currentRace.participants?.length || 0}
                </p>
              </div>
              <div className="bg-black/40 backdrop-blur-sm rounded-lg p-4 border border-yellow-500/30">
                <p className="text-yellow-400 text-sm font-semibold">STATUS</p>
                <p className="text-white text-lg font-bold">
                  {getTimeUntilRace(currentRace.date, currentRace.startTime)}
                </p>
              </div>
            </div>

            {/* View Event Button */}
            <button
              onClick={() => navigate(`/racing/event/${currentRace._id}`)}
              className="group mt-6 inline-flex items-center gap-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-full transition-all duration-300 shadow-lg"
            >
              View Event
              <ArrowRight className="w-5 h-5 transform transition-transform duration-300 group-hover:translate-x-2" />
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Controls */}
      {races.length > 1 && (
        <>
          <button
            onClick={prevSlide}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-20 bg-black/50 hover:bg-black/70 text-white p-3 rounded-full transition-all duration-200"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            onClick={nextSlide}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-20 bg-black/50 hover:bg-black/70 text-white p-3 rounded-full transition-all duration-200"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </>
      )}

      {/* Indicators */}
      {races.length > 1 && (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex space-x-2">
          {races.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`w-3 h-3 rounded-full transition-all duration-200 ${
                index === currentSlide
                  ? "bg-blue-500 scale-125"
                  : "bg-white/50 hover:bg-white/75"
              }`}
            />
          ))}
        </div>
      )}

      {/* Live Badge */}
      {currentRace?.liveCoverage?.streamStatus === "Live" && (
        <div className="absolute top-8 right-8 z-30">
          <div className="flex items-center space-x-2 bg-red-500 text-white px-4 py-2 rounded-full animate-pulse">
            <div className="w-2 h-2 bg-white rounded-full animate-ping"></div>
            <span className="font-bold font-montserrat">LIVE</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default HeroSection;
