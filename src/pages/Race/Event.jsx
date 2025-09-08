import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { raceAPI } from "../../utils/api";
import NavBar from "../../components/layout/NavBar";
import Footer from "../../components/layout/Footer";
import {
  Star,
  Calendar,
  MapPin,
  Clock,
  Users,
  Bell,
  Image as ImageIcon,
  Video,
  MessageCircle,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  Mail,
  Flag,
  Timer,
  Target,
  Thermometer,
  Cloud,
  User,
} from "lucide-react";
import { FaFlagCheckered } from "react-icons/fa";
import { toast } from "react-toastify";
import "./EventStyle.css";

const Event = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [race, setRace] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [newRating, setNewRating] = useState({ rating: 5, comment: "" });
  const [submittingRating, setSubmittingRating] = useState(false);
  const [notificationEmail, setNotificationEmail] = useState("");
  const [submittingNotification, setSubmittingNotification] = useState(false);
  const [timeLeft, setTimeLeft] = useState({});

  useEffect(() => {
    try {
      const slrhUser = localStorage.getItem("slrhUser");
      if (slrhUser) {
        const parsedUser = JSON.parse(slrhUser);
        if (parsedUser.email) {
          setNotificationEmail(parsedUser.email);
        }
      }
    } catch (error) {
      console.error("Error reading user email:", error);
    }
  }, []);

  // Countdown timer
  useEffect(() => {
    if (!race) return;

    const calculateTimeLeft = () => {
      const raceDate = new Date(race.date);
      const [hours, minutes] = race.startTime.split(":");
      raceDate.setHours(parseInt(hours), parseInt(minutes), 0, 0);

      const now = new Date();
      const difference = raceDate.getTime() - now.getTime();

      if (difference > 0) {
        return {
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60),
        };
      }
      return null;
    };

    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, [race]);

  useEffect(() => {
    const fetchRace = async () => {
      if (!id) {
        setError("Race ID is required");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const response = await raceAPI.getRaceWithDetails(id);

        console.log(response);

        if (response && response.data) {
          setRace(response.data);
        } else {
          setError("Race data not found");
        }
      } catch (err) {
        console.error("Error fetching race:", err);
        setError(err.response?.data?.message || "Failed to load race data");
      } finally {
        setLoading(false);
      }
    };

    fetchRace();
  }, [id]);

  const isRaceUpcoming = () => {
    if (!race) return false;
    const raceDate = new Date(race.date);
    const [hours, minutes] = race.startTime.split(":");
    raceDate.setHours(parseInt(hours), parseInt(minutes), 0, 0);
    return raceDate > new Date();
  };

  const handleNotificationSubmit = async () => {
    if (!notificationEmail) {
      toast.error("Please enter your email address");
      return;
    }

    try {
      setSubmittingNotification(true);
      await raceAPI.notify({ email: notificationEmail, raceId: id });
      toast.success("Notification scheduled successfully!");
    } catch (err) {
      console.error("Failed to schedule notification:", err);
      toast.error(
        err.response?.data?.message ||
          "Failed to schedule notification. Please try again."
      );
    } finally {
      setSubmittingNotification(false);
    }
  };

  const handleRatingSubmit = async () => {
    if (!newRating.rating || newRating.rating < 1 || newRating.rating > 5) {
      alert("Please select a valid rating (1-5 stars)");
      return;
    }

    try {
      setSubmittingRating(true);

      let stored = null;
      try {
        stored =
          localStorage.getItem("slrhUser") || localStorage.getItem("fanUser");
      } catch (e) {
        stored = null;
      }
      const parsedUser = stored ? JSON.parse(stored) : null;
      const userId = parsedUser?._id || parsedUser?.id || parsedUser?.userId;

      if (!userId) {
        navigate("/login");
        toast.error("You must be logged in to submit a rating.");
        return;
      }

      // Submit rating
      await raceAPI.addRating(id, {
        rating: newRating.rating,
        comment: newRating.comment,
        userId,
      });

      const fetchRes = await raceAPI.getRaceWithDetails(id);
      if (fetchRes && fetchRes.data) setRace(fetchRes.data);

      setShowRatingModal(false);
      setNewRating({ rating: 5, comment: "" });
      toast.success("Rating submitted successfully!");
    } catch (err) {
      console.error("Failed to submit rating:", err);
      if (err.response?.status === 401) {
        navigate("/login");
        toast.error("You must be logged in to submit a rating.");
      } else {
        toast.error(
          err.response?.data?.message ||
            "Failed to submit rating. Please try again."
        );
      }
    } finally {
      setSubmittingRating(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatTime = (time) => {
    if (!time) return "N/A";
    const [hours, minutes] = time.split(":");
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? "PM" : "AM";
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const nextPhoto = () => {
    if (race.behindTheScenes?.photos?.length > 0) {
      setCurrentPhotoIndex((prev) =>
        prev === race.behindTheScenes.photos.length - 1 ? 0 : prev + 1
      );
    }
  };

  const prevPhoto = () => {
    if (race.behindTheScenes?.photos?.length > 0) {
      setCurrentPhotoIndex((prev) =>
        prev === 0 ? race.behindTheScenes.photos.length - 1 : prev - 1
      );
    }
  };

  const nextVideo = () => {
    if (race.behindTheScenes?.videos?.length > 0) {
      setCurrentVideoIndex((prev) =>
        prev === race.behindTheScenes.videos.length - 1 ? 0 : prev + 1
      );
    }
  };

  const prevVideo = () => {
    if (race.behindTheScenes?.videos?.length > 0) {
      setCurrentVideoIndex((prev) =>
        prev === 0 ? race.behindTheScenes.videos.length - 1 : prev - 1
      );
    }
  };

  if (loading) {
    return (
      <>
        <NavBar />
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center mt-18">
          <div className="text-center">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600 text-lg">Loading event details...</p>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  if (error || !race) {
    return (
      <>
        <NavBar />
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center mt-18">
          <div className="text-center max-w-md mx-auto px-4">
            <div className="bg-white rounded-2xl p-8 shadow-lg">
              <h1 className="text-2xl font-bold text-gray-800 mb-4">
                Event Not Found
              </h1>
              <p className="text-gray-600 mb-6">
                {error || "Unable to load event data"}
              </p>
              <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 mx-auto"
              >
                <ArrowLeft className="w-5 h-5" />
                Go Back
              </button>
            </div>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  const upcoming = isRaceUpcoming();

  return (
    <>
      <NavBar />
      <div className="min-h-screen bg-neutral-900 text-gray-100 mt-18">
        {/* Hero Section */}
        <div className="relative h-96 overflow-hidden">
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{
              backgroundImage: `url(${
                race.banner || "/images/default-race-banner.jpg"
              })`,
            }}
          />
          <div className="absolute inset-0 bg-black/70"></div>

          <div className="relative h-full flex items-center justify-center">
            <div className="text-center max-w-4xl mx-auto px-4">
              {upcoming && timeLeft ? (
                <>
                  <h1 className="text-5xl lg:text-7xl font-bebas text-[#00FFFC] tracking-wider mb-6">
                    {race.name}
                  </h1>
                  <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-8 border border-white/20">
                    <p className="text-xl font-roboto text-white mb-6">
                      Race starts in:
                    </p>
                    <div className="grid grid-cols-4 gap-4 max-w-md mx-auto">
                      {[
                        { label: "Days", value: timeLeft.days || 0 },
                        { label: "Hours", value: timeLeft.hours || 0 },
                        { label: "Minutes", value: timeLeft.minutes || 0 },
                        { label: "Seconds", value: timeLeft.seconds || 0 },
                      ].map((item, index) => (
                        <div key={index} className="text-center">
                          <div className="bg-gradient-to-b from-blue-500 to-purple-600 rounded-lg p-4 mb-2">
                            <div className="text-2xl font-bold text-white">
                              {String(item.value).padStart(2, "0")}
                            </div>
                          </div>
                          <div className="text-sm text-gray-300">
                            {item.label}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <h1 className="text-5xl lg:text-7xl font-bebas text-[#00FFFC] tracking-wider animate-fade-in">
                  {race.name}
                </h1>
              )}
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
          <div className="bg-neutral-800 rounded-2xl shadow-lg overflow-hidden border border-neutral-700">
            <div className="flex overflow-x-auto">
              {[
                { id: "overview", label: "Overview" },
                { id: "teams", label: "Teams & Riders" },
                { id: "notify", label: "Get Notified" },
                { id: "ratings", label: "Rate Event" },
                { id: "behind", label: "Behind The Scenes" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-8 py-4 font-roboto font-semibold transition-all duration-300 border-b-2 whitespace-nowrap ${
                    activeTab === tab.id
                      ? "border-[#00D9D7] text-[#00FFFC] bg-neutral-700"
                      : "border-transparent text-gray-400 hover:text-[#5DFFFD] hover:bg-neutral-700"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Content Sections */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 pb-16">
          {/* Overview Tab */}
          {activeTab === "overview" && (
            <div className="grid lg:grid-cols-3 gap-8 animate-fade-in">
              {/* Race Details */}
              <div className="lg:col-span-2">
                <div className="bg-blue-500/10 border border-white/20 rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300">
                  <h2 className="text-2xl font-bebas tracking-wider font-bold text-white mb-6 flex items-center gap-3">
                    <FaFlagCheckered className="w-6 h-6 text-blue-600" />
                    Race Description
                  </h2>
                  <div className="prose prose-invert max-w-none font-roboto">
                    <p className="text-gray-300 leading-relaxed text-lg">
                      {race.description ||
                        "No description available for this race."}
                    </p>
                  </div>
                </div>
              </div>

              {/* Race Banner and Information */}
              <div className="space-y-6">
                {/* Race Information Card */}
                <div className="bg-blue-500/10 border border-white/20 rounded-2xl p-6 shadow-lg">
                  <h3 className="text-xl font-bebas tracking-wider font-bold text-white mb-4 flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-blue-600" />
                    Race Information
                  </h3>
                  <div className="space-y-4 font-roboto">
                    <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg">
                      <Calendar className="w-5 h-5 text-blue-600" />
                      <div>
                        <p className="text-sm text-gray-600">Date</p>
                        <p className="font-semibold text-gray-800">
                          {formatDate(race.date)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg">
                      <Clock className="w-5 h-5 text-green-600" />
                      <div>
                        <p className="text-sm text-gray-600">Start Time</p>
                        <p className="font-semibold text-gray-800">
                          {formatTime(race.startTime)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-purple-50 to-violet-50 rounded-lg">
                      <MapPin className="w-5 h-5 text-purple-600" />
                      <div>
                        <p className="text-sm text-gray-600">Location</p>
                        <p className="font-semibold text-gray-800">
                          {race.location}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-orange-50 to-red-50 rounded-lg">
                      <Target className="w-5 h-5 text-orange-600" />
                      <div>
                        <p className="text-sm text-gray-600">Track</p>
                        <p className="font-semibold text-gray-800">
                          {race.trackName}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg">
                      <Timer className="w-5 h-5 text-yellow-600" />
                      <div>
                        <p className="text-sm text-gray-600">Duration</p>
                        <p className="font-semibold text-gray-800">
                          {race.duration}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Weather and Track Status */}
                {(race.weatherCondition ||
                  race.temperature ||
                  race.trackStatus) && (
                  <div className="bg-blue-500/10 border border-white/20 rounded-2xl p-6 shadow-lg">
                    <h3 className="text-xl font-bebas tracking-wider font-bold text-white mb-4 flex items-center gap-2">
                      <Cloud className="w-5 h-5 text-blue-600" />
                      Weather & Track
                    </h3>
                    <div className="space-y-3 font-roboto">
                      {race.weatherCondition && (
                        <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-sky-50 to-blue-50 rounded-lg">
                          <Cloud className="w-5 h-5 text-sky-600" />
                          <span className="font-semibold text-gray-800">
                            {race.weatherCondition}
                          </span>
                        </div>
                      )}
                      {race.temperature && (
                        <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-red-50 to-orange-50 rounded-lg">
                          <Thermometer className="w-5 h-5 text-red-600" />
                          <span className="font-semibold text-gray-800">
                            {race.temperature}°C
                          </span>
                        </div>
                      )}
                      {race.trackStatus && (
                        <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-gray-50 to-slate-50 rounded-lg">
                          <Flag className="w-5 h-5 text-gray-600" />
                          <span className="font-semibold text-gray-800">
                            {race.trackStatus}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Teams and Riders Tab */}
          {activeTab === "teams" && (
            <div className="space-y-8 animate-fade-in">
              <div className="bg-blue-500/10 border border-white/20 rounded-2xl p-8 shadow-lg">
                <h2 className="text-2xl font-bebas tracking-wider font-bold text-white mb-8 flex items-center gap-3">
                  <Users className="w-6 h-6 text-blue-600" />
                  Participating Teams & Riders
                </h2>

                {/* Show participants */}
                {race.participants && race.participants.length > 0 ? (
                  <div className="space-y-8">
                    {Object.entries(
                      race.participants.reduce((teams, participant) => {
                        const teamKey =
                          participant.team?.name ||
                          participant.teamName ||
                          "Independent";
                        if (!teams[teamKey]) teams[teamKey] = [];
                        teams[teamKey].push(participant);
                        return teams;
                      }, {})
                    ).map(([teamName, teamParticipants]) => (
                      <div
                        key={teamName}
                        className="bg-gradient-to-r from-neutral-800 to-neutral-700 rounded-xl p-6 border border-neutral-600"
                      >
                        <div className="flex items-center gap-3 mb-6">
                          <div className="w-12 h-12 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center">
                            <Users className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <h3 className="text-xl font-bebas tracking-wider font-bold text-[#00FFFC]">
                              {teamName}
                            </h3>
                            <p className="text-gray-400 font-roboto">
                              {teamParticipants.length} rider
                              {teamParticipants.length !== 1 ? "s" : ""}
                            </p>
                          </div>
                        </div>

                        {/* Riders */}
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {teamParticipants.map((participant, index) => {
                            const avatar =
                              participant.player?.profilePicture ||
                              participant.playerId?.profilePicture ||
                              null;

                            const displayName =
                              participant.player?.name ||
                              participant.playerName ||
                              participant.playerId?.name ||
                              "Unknown";

                            return (
                              <div
                                key={index}
                                className="bg-neutral-800 rounded-lg p-4 hover:bg-neutral-700 transition-all duration-300 border border-neutral-600"
                              >
                                <div className="flex items-center gap-3 mb-3">
                                  <div className="w-12 h-12 rounded-full overflow-hidden bg-neutral-600 flex-shrink-0 flex items-center justify-center">
                                    {avatar ? (
                                      <img
                                        src={avatar}
                                        alt={displayName}
                                        className="w-full h-full object-cover"
                                        onError={(e) => {
                                          e.currentTarget.style.display =
                                            "none";
                                        }}
                                      />
                                    ) : (
                                      <User className="w-5 h-5 text-white" />
                                    )}
                                  </div>
                                  <div className="flex-1">
                                    <h4 className="font-semibold font-roboto text-white">
                                      {displayName}
                                    </h4>
                                    <p className="text-sm text-gray-400">
                                      Starting Position: #
                                      {participant.startingPosition ?? "-"}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-400 mb-2">
                      No Participants Listed
                    </h3>
                    <p className="text-gray-500">
                      Check back later for the participant list.
                    </p>
                  </div>
                )}

                {/* Show Race-Level Medical Team */}
                {race.medicalTeam && race.medicalTeam.length > 0 && (
                  <div className="mt-10">
                    <h3 className="text-xl font-bebas tracking-wider font-bold text-red-400 mb-4 flex items-center gap-2">
                      <User className="w-5 h-5 text-red-400" />
                      Medical Team
                    </h3>
                    <div className="flex flex-wrap gap-3">
                      {race.medicalTeam.map((member, i) => (
                        <div
                          key={i}
                          className="bg-neutral-800/60 border border-neutral-700 rounded-lg px-4 py-3 text-sm text-gray-300"
                        >
                          <div className="font-medium">{member.name}</div>
                          <div className="text-xs text-gray-400">
                            {member.role}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Get Notified Tab */}
          {activeTab === "notify" && (
            <div className="space-y-8 animate-fade-in">
              <div className="bg-blue-500/10 border border-white/20 rounded-2xl p-8 shadow-lg max-w-2xl mx-auto">
                <h2 className="text-2xl font-bebas tracking-wider font-bold text-white mb-6 flex items-center gap-3">
                  <Bell className="w-6 h-6 text-yellow-500" />
                  Get Notified
                </h2>
                <div className="text-center mb-8">
                  <p className="text-gray-300 font-roboto text-lg mb-2">
                    Want to be reminded before the race starts?
                  </p>
                  <p className="text-gray-400 font-roboto">
                    We'll send you an email notification 30 minutes before the
                    race begins.
                  </p>
                </div>

                <div className="space-y-6">
                  <div>
                    <label className="block text-white font-roboto font-semibold mb-3">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="email"
                        value={notificationEmail}
                        onChange={(e) => setNotificationEmail(e.target.value)}
                        placeholder="Enter your email address"
                        className="w-full pl-12 pr-4 py-4 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                      />
                    </div>
                  </div>

                  <button
                    onClick={handleNotificationSubmit}
                    disabled={submittingNotification || !upcoming}
                    className="w-full px-6 py-4 bg-gradient-to-r from-yellow-500 to-orange-600 text-black rounded-lg hover:from-yellow-600 hover:to-orange-700 transition-all duration-300 font-bebas tracking-wider font-bold text-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                  >
                    {submittingNotification ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-black"></div>
                        Scheduling...
                      </>
                    ) : upcoming ? (
                      <>
                        <Bell className="w-5 h-5" />
                        Notify Me
                      </>
                    ) : (
                      "Race Already Started"
                    )}
                  </button>

                  {!upcoming && (
                    <p className="text-center text-gray-400 font-roboto text-sm">
                      Notifications are only available for upcoming races.
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Rate Event Tab */}
          {activeTab === "ratings" && (
            <div className="space-y-8 animate-fade-in">
              <div className="bg-blue-500/10 border border-white/20 rounded-2xl p-8 shadow-lg">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                  <h2 className="text-2xl font-bebas tracking-wider font-bold text-white flex items-center gap-3">
                    <MessageCircle className="w-6 h-6 text-blue-500" />
                    Event Ratings & Reviews
                  </h2>
                  <div className="text-center font-roboto bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl p-4 border border-yellow-100">
                    <div className="text-3xl font-bold text-yellow-600 mb-1">
                      {race.averageRating?.toFixed(1) || "0.0"}
                    </div>
                    <div className="flex justify-center mb-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-5 h-5 ${
                            star <= Math.round(race.averageRating || 0)
                              ? "fill-yellow-400 text-yellow-400"
                              : "text-gray-300"
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-sm text-gray-600">
                      {race.totalRatings || 0} review
                      {(race.totalRatings || 0) !== 1 ? "s" : ""}
                    </p>
                  </div>
                </div>

                {/* Add Rating Button */}
                <div className="mb-6">
                  <button
                    onClick={() => setShowRatingModal(true)}
                    className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-300 font-bebas tracking-wider font-semibold flex items-center justify-center gap-2"
                  >
                    <Star className="w-5 h-5" />
                    Rate This Event
                  </button>
                </div>

                {/* Ratings List */}
                {race.fanRatings && race.fanRatings.length > 0 ? (
                  <div className="space-y-4 font-roboto max-h-96 overflow-y-auto">
                    {race.fanRatings.map((rating, index) => (
                      <div
                        key={index}
                        className="border-l-4 pl-6 py-4 bg-gradient-to-r from-gray-50 to-blue-50 rounded-r-lg hover:from-blue-50 hover:to-blue-100 transition-all duration-200 border border-gray-100"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div className="flex">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                  key={star}
                                  className={`w-4 h-4 ${
                                    star <= rating.rating
                                      ? "fill-yellow-400 text-yellow-400"
                                      : "text-gray-300"
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="font-semibold text-gray-800">
                              {rating.rating}/5
                            </span>
                          </div>
                          <span className="text-sm mr-2 text-gray-500">
                            {formatDate(rating.createdAt)}
                          </span>
                        </div>

                        {/* Fan Info */}
                        <div className="flex items-center gap-3 mb-2">
                          {rating.userId?.profilePicture ? (
                            <img
                              src={rating.userId.profilePicture}
                              alt={rating.userId?.fullName || "Fan"}
                              className="w-8 h-8 rounded-full object-cover"
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                            />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-neutral-700 flex items-center justify-center">
                              <User className="w-5 h-5 text-white" />
                            </div>
                          )}
                          <span className="text-sm font-medium text-gray-800">
                            {rating.userId?.fullName || "Anonymous Fan"}
                          </span>
                        </div>
                        {rating.comment && (
                          <p className="text-gray-700 leading-relaxed">
                            {rating.comment}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <MessageCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-400 mb-2">
                      No Reviews Yet
                    </h3>
                    <p className="text-gray-400 mb-4">
                      Be the first to rate this event!
                    </p>
                    <button
                      onClick={() => setShowRatingModal(true)}
                      className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 font-semibold"
                    >
                      Write First Review
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Behind The Scenes Tab */}
          {activeTab === "behind" && (
            <div className="space-y-8 animate-fade-in">
              {/* Photos Section */}
              {race.behindTheScenes?.photos?.length > 0 && (
                <div className="bg-blue-500/10 border border-white/20 rounded-2xl p-8 shadow-lg">
                  <h2 className="text-2xl font-bebas tracking-wider font-bold text-white mb-6 flex items-center gap-3">
                    <ImageIcon className="w-6 h-6 text-green-500" />
                    Behind The Scenes - Photos
                  </h2>
                  <div className="relative">
                    <div className="aspect-video rounded-xl overflow-hidden mb-4 bg-gray-800">
                      <img
                        src={
                          race.behindTheScenes.photos[currentPhotoIndex]?.url
                        }
                        alt={`Behind the scenes ${currentPhotoIndex + 1}`}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                        onError={(e) => {
                          e.currentTarget.src = "/images/default-highlight.png";
                        }}
                      />
                    </div>
                    {race.behindTheScenes.photos.length > 1 && (
                      <div className="flex justify-between items-center">
                        <button
                          onClick={prevPhoto}
                          className="p-3 bg-black/50 text-white rounded-full hover:bg-black/70 transition-all duration-200"
                        >
                          <ChevronLeft className="w-5 h-5" />
                        </button>
                        <div className="flex gap-2">
                          {race.behindTheScenes.photos.map((_, index) => (
                            <button
                              key={index}
                              onClick={() => setCurrentPhotoIndex(index)}
                              className={`w-3 h-3 rounded-full transition-all duration-200 ${
                                index === currentPhotoIndex
                                  ? "bg-blue-600"
                                  : "bg-gray-400 hover:bg-gray-300"
                              }`}
                            />
                          ))}
                        </div>
                        <button
                          onClick={nextPhoto}
                          className="p-3 bg-black/50 text-white rounded-full hover:bg-black/70 transition-all duration-200"
                        >
                          <ChevronRight className="w-5 h-5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Videos Section */}
              {race.behindTheScenes?.videos?.length > 0 && (
                <div className="bg-blue-500/10 border border-white/20 rounded-2xl p-8 shadow-lg">
                  <h2 className="text-2xl font-bebas tracking-wider font-bold text-white mb-6 flex items-center gap-3">
                    <Video className="w-6 h-6 text-red-500" />
                    Behind The Scenes - Videos
                  </h2>
                  <div className="relative">
                    <div className="aspect-video rounded-xl overflow-hidden mb-4 bg-gray-800">
                      <iframe
                        src={
                          race.behindTheScenes.videos[currentVideoIndex]
                            ?.embedUrl
                        }
                        className="w-full h-full"
                        frameBorder="0"
                        allowFullScreen
                        title={`Behind the scenes video ${
                          currentVideoIndex + 1
                        }`}
                      />
                    </div>
                    {race.behindTheScenes.videos.length > 1 && (
                      <div className="flex justify-between items-center">
                        <button
                          onClick={prevVideo}
                          className="p-3 bg-black/50 text-white rounded-full hover:bg-black/70 transition-all duration-200"
                        >
                          <ChevronLeft className="w-5 h-5" />
                        </button>
                        <div className="flex gap-2">
                          {race.behindTheScenes.videos.map((_, index) => (
                            <button
                              key={index}
                              onClick={() => setCurrentVideoIndex(index)}
                              className={`w-3 h-3 rounded-full transition-all duration-200 ${
                                index === currentVideoIndex
                                  ? "bg-red-600"
                                  : "bg-gray-400 hover:bg-gray-300"
                              }`}
                            />
                          ))}
                        </div>
                        <button
                          onClick={nextVideo}
                          className="p-3 bg-black/50 text-white rounded-full hover:bg-black/70 transition-all duration-200"
                        >
                          <ChevronRight className="w-5 h-5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* No Media Message */}
              {!race.behindTheScenes?.photos?.length &&
                !race.behindTheScenes?.videos?.length && (
                  <div className="bg-blue-500/10 border border-white/20 rounded-2xl p-8 shadow-lg text-center">
                    <ImageIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-400 mb-2">
                      No Behind The Scenes Content
                    </h3>
                    <p className="text-gray-500">
                      Check back after the race for exclusive photos and videos!
                    </p>
                  </div>
                )}
            </div>
          )}
        </div>

        {/* Rating Modal */}
        {showRatingModal && (
          <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
            <div
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
              onClick={() => setShowRatingModal(false)}
            />

            <div className="relative w-full max-w-md p-8 rounded-2xl bg-blue-500/30 backdrop-blur-md border border-white/10 shadow-2xl transform transition-all animate-scale-in">
              <h3 className="text-2xl font-bebas tracking-wider font-bold text-white mb-6">
                Rate {race.name}
              </h3>

              <div className="mb-6 font-roboto">
                <p className="text-gray-300 mb-3">
                  How would you rate this event?
                </p>
                <div className="flex justify-center gap-2 mb-4">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() =>
                        setNewRating({ ...newRating, rating: star })
                      }
                      className="transform hover:scale-110 transition-transform duration-200"
                    >
                      <Star
                        className={`w-8 h-8 ${
                          star <= newRating.rating
                            ? "fill-yellow-400 text-yellow-400"
                            : "text-white/40 hover:text-yellow-300"
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <p className="text-center text-sm text-gray-400">
                  {newRating.rating} star{newRating.rating !== 1 ? "s" : ""}
                </p>
              </div>

              <div className="mb-6 font-roboto">
                <label className="block text-white font-semibold mb-2">
                  Comment (optional)
                </label>
                <textarea
                  value={newRating.comment}
                  onChange={(e) =>
                    setNewRating({ ...newRating, comment: e.target.value })
                  }
                  placeholder="Share your thoughts about this event..."
                  className="w-full p-4 border text-white rounded-lg focus:ring-2 focus:ring-blue-500 transition-all duration-200 resize-none bg-white/10 placeholder-white/60 border-white/10"
                  rows="4"
                  maxLength={500}
                />
                <p className="text-xs text-gray-400 mt-1">
                  {newRating.comment.length}/500 characters
                </p>
              </div>

              <div className="flex gap-4">
                <button
                  onClick={() => {
                    setShowRatingModal(false);
                    setNewRating({ rating: 5, comment: "" });
                  }}
                  disabled={submittingRating}
                  className="flex-1 px-6 py-3 font-bebas tracking-wider border border-white/20 text-white/90 rounded-lg hover:bg-white/5 transition-colors duration-200 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  onClick={handleRatingSubmit}
                  disabled={submittingRating}
                  className="flex-1 px-6 py-3 font-bebas tracking-wider bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 font-semibold disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {submittingRating ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Submitting...
                    </>
                  ) : (
                    "Submit Rating"
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </>
  );
};

export default Event;
