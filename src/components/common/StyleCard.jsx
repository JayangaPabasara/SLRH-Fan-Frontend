import React from "react";
import { useNavigate } from "react-router-dom";
import {
  Calendar,
  MapPin,
  Clock,
  Trophy,
  ArrowRight,
  Play,
} from "lucide-react";

const StyleCard = ({ race, index = 0 }) => {
  const navigate = useNavigate();

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date
      .toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
      })
      .toUpperCase();
  };

  const handleCardClick = () => {
    if (
      race.liveCoverage?.streamStatus === "Live" &&
      race.liveCoverage?.liveRaceLink
    ) {
      window.open(
        race.liveCoverage.liveRaceLink,
        "_blank",
        "noopener,noreferrer"
      );
    } else {
      navigate(`/racing/event/${race._id}`);
    }
  };

  const isLive = race.liveCoverage?.streamStatus === "Live";
  const streamLink = race.liveCoverage?.liveRaceLink || "";

  return (
    <div
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          handleCardClick();
        }
      }}
      onClick={handleCardClick}
      className="group relative overflow-hidden bg-gradient-to-br from-cyan-400 to-cyan-600 transform hover:scale-105 transition-all duration-300 hover:shadow-2xl cursor-pointer"
      style={{
        animationDelay: `${index * 100}ms`,
        clipPath:
          "polygon(0 0, 100% 0, 100% calc(100% - 40px), calc(100% - 40px) 100%, 0 100%)",
      }}
    >
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12 transform -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>

      <div className="absolute top-35 right-4 z-40 opacity-0 group-hover:opacity-100 transform group-hover:translate-y-0 -translate-y-1 transition-all duration-200 flex items-center gap-2 pointer-events-none">
        <button
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
            if (isLive && streamLink) {
              window.open(streamLink, "_blank", "noopener,noreferrer");
            } else {
              navigate(`/racing/event/${race._id}`);
            }
          }}
          className="pointer-events-auto flex items-center gap-2 px-3 py-2 rounded-full bg-white/20 hover:bg-white/20 text-white backdrop-blur-sm transition-all duration-150"
          aria-label={isLive ? "View Stream" : "More details"}
        >
          {isLive ? (
            <Play className="w-5 h-5" />
          ) : (
            <ArrowRight className="w-5 h-5" />
          )}
          <span className="text-xs font-medium">
            {isLive ? "View Stream" : "More details"}
          </span>
        </button>
      </div>

      {/* Championship Badge */}
      {race.isChampionship && (
        <div className="absolute top-4 right-4 z-30">
          <div className="bg-yellow-400 rounded-2xl text-yellow-900 px-3 py-1 text-xs font-bold font-roboto flex items-center">
            <Trophy className="w-3 h-3 mr-1" />
            CHAMPIONSHIP
          </div>
        </div>
      )}

      <div className="relative p-6 text-black">
        {/* Race Category and Round */}
        <div className="mt-4">
          <h3 className="text-2xl font-bebas tracking-wider font-bold uppercase leading-tight">
            {race.name ||
              `${race.category} ROUND ${race.season?.split(" ")[1] || "1"}`}
          </h3>
        </div>

        {/* Date */}
        <div className="mb-4 font-bebas tracking-wider">
          <div className="flex items-center mt-1 text-sm opacity-90">
            <Calendar className="w-4 h-4 inline-block mr-1 text-gray-700" />
            <p className="text-xl font-black">{formatDate(race.date)}</p>
          </div>
          <div className="flex items-center mt-1 text-sm opacity-90">
            <Clock className="w-4 h-4 inline-block mr-1 text-gray-700" />
            <span>{race.startTime}</span>
          </div>
        </div>

        <div className="mb-4">
          <div className="flex items-center text-lg font-semibold">
            <MapPin className="w-4 h-4 inline-block mr-1 text-gray-700" />
            <span className="font-montserrat">{race.location}</span>
          </div>
          <p className="text-sm font-montserrat opacity-90">{race.trackName}</p>
        </div>

        {/* Category Badge */}
        <div className="mb-4">
          <span className="inline-block font-roboto rounded-2xl bg-white/20 backdrop-blur-sm px-3 py-1 text-sm font-medium">
            {race.category}
          </span>
        </div>

        {/* Race Details */}
        <div className="text-xs font-montserrat opacity-75 space-y-1">
          <p>
            Laps: {race.lapCount} × {race.lapDistance}km
          </p>
          <p>Duration: {race.duration}</p>
          {race.participants?.length > 0 && (
            <p>Participants: {race.participants.length}</p>
          )}
        </div>

        {/* Season Badge */}
        <div className="absolute bottom-2 right-12">
          <span className="bg-black/30 font-roboto rounded-2xl text-white backdrop-blur-sm px-2 py-1 text-xs font-bold">
            {race.season}
          </span>
        </div>

        {/* Live Status */}
        {isLive && (
          <div className="absolute top-4 left-4 z-20">
            <div className="flex items-center font-roboto rounded-2xl bg-red-500 text-white px-2 py-1 text-xs font-bold">
              <div className="w-2 h-2 bg-white rounded-full mr-1 animate-pulse"></div>
              LIVE
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StyleCard;
