import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { teamsAPI } from "../../utils/api";
import NavBar from "../../components/layout/NavBar";
import Footer from "../../components/layout/Footer";
import {
  Star,
  Trophy,
  Award,
  Target,
  Users,
  MessageCircle,
  Heart,
  Share2,
  ArrowLeft,
  User,
  Handshake,
  Activity,
} from "lucide-react";
import { FaCoins, FaFlagCheckered } from "react-icons/fa";
import { toast } from "react-toastify";

// Rating Modal
const RatingModal = ({
  showRatingModal,
  setShowRatingModal,
  team,
  newRating,
  setNewRating,
  handleRatingSubmit,
  submittingRating,
}) => {
  if (!showRatingModal) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        aria-hidden="true"
      />
      <div className="relative w-full max-w-md p-8 rounded-2xl bg-blue-500/30 backdrop-blur-md border border-white/10 shadow-2xl transform transition-all">
        <h3 className="text-2xl font-bebas tracking-wider font-bold text-white mb-6">
          Rate {team?.teamName}
        </h3>
        <div className="mb-6 font-roboto">
          <p className="text-gray-400 mb-3">How would you rate this team?</p>
          <div className="flex justify-center gap-2 mb-4">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                onClick={() => setNewRating({ ...newRating, rating: star })}
                className="transform hover:scale-110 transition-transform duration-200"
                type="button"
                aria-label={`${star} star`}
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
            placeholder="Share your thoughts about this team..."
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
            className="flex-1 px-6 py-3 font-bebas tracking-wider border border-white/20 text-white/90 rounded-lg hover:bg-white/5 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            onClick={handleRatingSubmit}
            disabled={submittingRating}
            className="flex-1 px-6 py-3 font-bebas tracking-wider bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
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
  );
};

const TeamProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [team, setTeam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [newRating, setNewRating] = useState({ rating: 5, comment: "" });
  const [isLiked, setIsLiked] = useState(false);
  const [submittingRating, setSubmittingRating] = useState(false);

  useEffect(() => {
    const fetchTeam = async () => {
      if (!id) return setError("Team ID is required");
      try {
        setLoading(true);
        const response = await teamsAPI.getPublicTeamById(id);
        if (response && response.data) setTeam(response.data);
        else setError("Team data not found");
      } catch (err) {
        console.error(err);
        setError(err.response?.data?.message || "Failed to load team data");
      } finally {
        setLoading(false);
      }
    };
    fetchTeam();
  }, [id]);

  const handleRatingSubmit = async () => {
    if (!newRating.rating || newRating.rating < 1 || newRating.rating > 5) {
      alert("Please select a valid rating (1-5 stars)");
      return;
    }
    try {
      setSubmittingRating(true);
      await teamsAPI.addTeamRating(id, newRating);
      const response = await teamsAPI.getPublicTeamById(id);
      if (response && response.data) setTeam(response.data);
      setShowRatingModal(false);
      setNewRating({ rating: 5, comment: "" });
      toast.success("Thank you for your valuable rating.");
    } catch (err) {
      console.error(err);
      if (err.response?.status === 401) {
        navigate("/login");
        toast.error("You must be logged in to submit a rating.");
      } else {
        toast.error(err.response?.data?.message || "Failed to submit rating.");
      }
    } finally {
      setSubmittingRating(false);
    }
  };

  const formatCurrency = (amount) => {
    if (!amount) return "රු 0";
    return new Intl.NumberFormat("en-LK", {
      style: "currency",
      currency: "LKR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const calculateAverageRating = (ratings) => {
    if (!ratings || ratings.length === 0) return 0;
    const sum = ratings.reduce((acc, r) => acc + r.rating, 0);
    return (sum / ratings.length).toFixed(1);
  };

  const calculateRatingSum = (ratings) => {
    if (!ratings || ratings.length === 0) return 0;
    return ratings.reduce((acc, r) => acc + r.rating, 0);
  };

  if (loading)
    return (
      <>
        <NavBar />
        <div className="min-h-screen bg-neutral-900 flex items-center justify-center mt-18">
          <div className="text-center">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600 text-lg">Loading team profile...</p>
          </div>
        </div>
        <Footer />
      </>
    );

  if (error || !team)
    return (
      <>
        <NavBar />
        <div className="min-h-screen bg-neutral-900 flex items-center justify-center mt-18">
          <div className="text-center max-w-md mx-auto px-4">
            <div className="bg-neutral-800 rounded-2xl p-8 shadow-lg">
              <h1 className="text-2xl font-bold text-gray-100 mb-4">
                Team Not Found
              </h1>
              <p className="text-gray-400 mb-6">
                {error || "Unable to load team data"}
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

  const avgRating = calculateAverageRating(team.fanRatings);
  const ratingSum = calculateRatingSum(team.fanRatings);
  const winRate = team.numberOfRaceParticipated
    ? (
        ((team.numberOfFirstPlaces || 0) / team.numberOfRaceParticipated) *
        100
      ).toFixed(1)
    : 0;
  const avgPrizePerRace = team.numberOfRaceParticipated
    ? (team.totalWinningPrizeAmount || 0) / team.numberOfRaceParticipated
    : 0;

  return (
    <>
      <NavBar />
      <div className="min-h-screen bg-neutral-900 text-gray-100 mt-18">
        {/* Hero Section */}
        <div className="relative h-auto sm:h-96 overflow-hidden">
          {team.bannerPoster ? (
            <img
              src={team.bannerPoster}
              alt={team.teamName}
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-r from-blue-900 to-purple-900" />
          )}
          <div className="absolute inset-0 bg-black/50"></div>
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 flex flex-col sm:flex-row items-center gap-6 sm:gap-8">
            <div className="w-48 h-48 sm:w-56 sm:h-56 rounded-full overflow-hidden border-4 border-[#00FFFC] shadow-2xl flex-shrink-0">
              {team.teamLogo ? (
                <img
                  src={team.teamLogo}
                  alt={team.teamName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gray-600 flex items-center justify-center">
                  <Users className="w-20 h-20 text-gray-300" />
                </div>
              )}
            </div>
            <div className="text-center sm:text-left flex-1">
              <h1 className="text-4xl sm:text-5xl font-bebas text-[#00FFFC] tracking-wider font-bold mb-4">
                {team.teamName}
              </h1>
              <div className="flex flex-wrap justify-center sm:justify-start gap-3 mb-6 text-white">
                {team.raceCategories?.length > 0 && (
                  <span className="bg-white text-black bg-opacity-20 px-4 py-2 rounded-full text-lg backdrop-blur-sm flex items-center gap-1">
                    <FaFlagCheckered />{" "}
                    {team.raceCategories.slice(0, 2).join(", ")}
                    {team.raceCategories.length > 2 &&
                      ` +${team.raceCategories.length - 2}`}
                  </span>
                )}
                <span className="bg-white text-black bg-opacity-20 px-4 py-2 rounded-full text-lg backdrop-blur-sm flex items-center gap-1">
                  <Users />{" "}
                  {(team.driversRiders?.length || 0) +
                    (team.otherMembers?.length || 0)}{" "}
                  Members
                </span>
                <span className="bg-white text-black bg-opacity-20 px-4 py-2 rounded-full text-lg backdrop-blur-sm flex items-center gap-1">
                  <Trophy /> {team.numberOfTrofie || 0} Trophies
                </span>
              </div>
              {avgRating > 0 && (
                <div className="flex justify-center sm:justify-start items-center gap-6 mb-6">
                  <div className="flex items-center gap-2">
                    <Star className="w-6 h-6 fill-yellow-400 text-yellow-400" />
                    <span className="text-2xl font-bold">{avgRating}</span>
                    <span className="text-lg opacity-80">
                      ({team.fanRatings?.length || 0} reviews)
                    </span>
                  </div>
                </div>
              )}
              <div className="flex justify-center sm:justify-start gap-4">
                <button
                  onClick={() => setIsLiked(!isLiked)}
                  className={`flex items-center text-red-500 gap-2 px-6 py-3 rounded-full transition-all duration-300 ${
                    isLiked
                      ? "bg-red-500 hover:bg-red-600"
                      : "bg-white bg-opacity-20 hover:bg-opacity-30"
                  } backdrop-blur-sm`}
                >
                  <Heart
                    className={`w-5 h-5 ${isLiked ? "fill-current" : ""}`}
                  />
                  {isLiked ? "Liked" : "Like"}
                </button>
                <button className="flex items-center text-blue-500 gap-2 px-6 py-3 bg-white bg-opacity-20 hover:bg-opacity-30 rounded-full transition-all duration-300 backdrop-blur-sm">
                  <Share2 className="w-5 h-5" />
                  Share
                </button>
                <button
                  onClick={() => setShowRatingModal(true)}
                  className="flex items-center gap-2 px-6 py-3 bg-yellow-500 hover:bg-yellow-600 text-black rounded-full transition-all duration-300 font-semibold"
                >
                  <Star className="w-5 h-5" /> Rate Team
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              icon: Target,
              label: "Races",
              value: team.numberOfRaceParticipated || 0,
              color: "bg-blue-600",
            },
            {
              icon: Trophy,
              label: "Trophies",
              value: team.numberOfTrofie || 0,
              color: "bg-yellow-600",
            },
            {
              icon: Award,
              label: "First Places",
              value: team.numberOfFirstPlaces || 0,
              color: "bg-green-600",
            },
            {
              icon: FaCoins,
              label: "Prize Money",
              value: formatCurrency(team.totalWinningPrizeAmount || 0),
              color: "bg-purple-600",
            },
          ].map((stat, index) => (
            <div
              key={index}
              className="bg-neutral-800 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 border border-neutral-700"
            >
              <div
                className={`w-12 h-12 ${stat.color} rounded-xl flex items-center justify-center mb-4`}
              >
                <stat.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-1">
                {stat.value}
              </h3>
              <p className="text-gray-400">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
          <div className="bg-neutral-800 font-roboto rounded-2xl shadow-lg overflow-hidden border border-neutral-700">
            <div className="flex overflow-x-auto scrollbar-hide">
              {[
                { id: "overview", label: "Overview" },
                { id: "achievements", label: "Achievements" },
                { id: "members", label: "Team Members" },
                { id: "ratings", label: "Ratings" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-8 py-4 font-semibold transition-all duration-300 border-b-2 whitespace-nowrap ${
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
            <div className="grid lg:grid-cols-3 gap-8">
              {/* Team Information */}
              <div className="lg:col-span-2 space-y-8">
                <div className="bg-blue-500/10 border border-white/20 rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300">
                  <h2 className="text-2xl font-bebas tracking-wider font-bold text-white mb-6 flex items-center gap-3">
                    <Users className="w-6 h-6 text-blue-600" />
                    Team Information
                  </h2>
                  <div className="grid font-montserrat md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <FaFlagCheckered className="w-5 h-5 text-gray-500" />
                        <div>
                          <p className="text-sm text-gray-500">
                            Race Categories
                          </p>
                          <p className="font-semibold">
                            {team.raceCategories?.join(", ") || "N/A"}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Users className="w-5 h-5 text-gray-500" />
                        <div>
                          <p className="text-sm text-gray-500">Total Members</p>
                          <p className="font-semibold">
                            {(team.driversRiders?.length || 0) +
                              (team.otherMembers?.length || 0)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Trophy className="w-5 h-5 text-gray-500" />
                        <div>
                          <p className="text-sm text-gray-500">Championships</p>
                          <p className="font-semibold">
                            {team.numberOfTrofie || 0}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <Award className="w-5 h-5 text-gray-500" />
                        <div>
                          <p className="text-sm text-gray-500">First Places</p>
                          <p className="font-semibold">
                            {team.numberOfFirstPlaces || 0}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Target className="w-5 h-5 text-gray-500" />
                        <div>
                          <p className="text-sm text-gray-500">
                            Races Participated
                          </p>
                          <p className="font-semibold">
                            {team.numberOfRaceParticipated || 0}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <FaCoins className="w-5 h-5 text-gray-500" />
                        <div>
                          <p className="text-sm text-gray-500">
                            Total Prize Money
                          </p>
                          <p className="font-semibold">
                            {formatCurrency(team.totalWinningPrizeAmount || 0)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Sidebar */}
              <div className="space-y-8">
                {/* Sponsors */}
                <div className="bg-blue-500/20 border border-white/20 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300">
                  <h3 className="text-xl font-bold font-bebas tracking-wider text-white mb-4 flex items-center gap-2">
                    <Handshake className="w-5 h-5 text-yellow-400" />
                    Sponsors
                  </h3>
                  {team.sponsors && team.sponsors.length > 0 ? (
                    <div className="font-montserrat space-y-2">
                      {team.sponsors.map((sponsor, index) => (
                        <div
                          key={index}
                          className="bg-gradient-to-r from-gray-700 to-blue-700 text-gray-200 rounded-lg p-3 text-center hover:from-blue-700 hover:to-blue-600 transition-all duration-200 border border-gray-600"
                        >
                          {String(sponsor).replace(/[\[\]"]+/g, "")}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-400 italic">No sponsors listed</p>
                  )}
                </div>

                {/* Quick Stats */}
                <div className="bg-blue-500/20 border border-white/20 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300">
                  <h3 className="text-xl flex gap-2 font-bebas tracking-wider items-center font-bold text-white mb-4">
                    <Activity className="w-5 h-5 text-green-600" />
                    Quick Stats
                  </h3>
                  <div className="space-y-4 font-montserrat">
                    <div className="flex justify-between items-center p-3 bg-gradient-to-r from-green-700 to-emerald-700 rounded-lg border border-green-600">
                      <span className="text-gray-200">Win Rate</span>
                      <span className="font-bold text-green-300">
                        {winRate}%
                      </span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-gradient-to-r from-purple-700 to-violet-700 rounded-lg border border-purple-600">
                      <span className="text-gray-200">Avg Prize/Race</span>
                      <span className="font-bold text-purple-300">
                        {formatCurrency(avgPrizePerRace)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Achievements Tab */}
          {activeTab === "achievements" && (
            <div className="space-y-8">
              <div className="bg-blue-500/20 border border-white/20 rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300">
                <h2 className="text-2xl font-bold font-bebas tracking-wider text-white mb-6 flex items-center gap-3">
                  <Trophy className="w-6 h-6 text-yellow-500" />
                  Best Achievements
                </h2>
                {team.bestAchievements && team.bestAchievements.length > 0 ? (
                  <div className="space-y-3 font-montserrat">
                    {team.bestAchievements.map((achievement, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-3 p-4 bg-gradient-to-r from-yellow-700 to-orange-700 rounded-lg hover:shadow-md transition-all duration-200 border border-yellow-600"
                      >
                        <Award className="w-5 h-5 text-yellow-300 flex-shrink-0" />
                        <span className="font-medium text-gray-200">
                          {String(achievement).replace(/[\[\]"]+/g, "")}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-400 italic">
                    No achievements recorded yet.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Team Members Tab */}
          {activeTab === "members" && (
            <div className="space-y-8">
              <div className="grid md:grid-cols-2 gap-8">
                {/* Drivers/Riders */}
                <div className="bg-blue-500/20 border border-white/20 rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300">
                  <h2 className="text-2xl font-bold font-bebas tracking-wider text-white mb-6 flex items-center gap-3">
                    <Users className="w-6 h-6 text-blue-500" />
                    Drivers & Riders
                  </h2>
                  {team.driversRiders && team.driversRiders.length > 0 ? (
                    <div className="space-y-3 font-montserrat">
                      {team.driversRiders.map((member, index) => (
                        <div
                          key={index}
                          className="flex items-center gap-3 p-4 bg-gradient-to-r from-blue-700 to-indigo-700 rounded-lg hover:shadow-md transition-all duration-200 border border-blue-600"
                        >
                          <User className="w-5 h-5 text-blue-300 flex-shrink-0" />
                          <span className="font-medium text-gray-200">
                            {String(member).replace(/[\[\]"]+/g, "")}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-400 italic">
                      No drivers/riders listed.
                    </p>
                  )}
                </div>

                {/* Other Members */}
                <div className="bg-blue-500/20 border border-white/20 rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300">
                  <h2 className="text-2xl font-bold font-bebas tracking-wider text-white mb-6 flex items-center gap-3">
                    <User className="w-6 h-6 text-purple-500" />
                    Other Members
                  </h2>
                  {team.otherMembers && team.otherMembers.length > 0 ? (
                    <div className="space-y-3 font-montserrat">
                      {team.otherMembers.map((member, index) => (
                        <div
                          key={index}
                          className="flex items-center gap-3 p-4 bg-gradient-to-r from-purple-700 to-pink-700 rounded-lg hover:shadow-md transition-all duration-200 border border-purple-600"
                        >
                          <User className="w-5 h-5 text-pink-300 flex-shrink-0" />
                          <span className="font-medium text-gray-200">
                            {String(member).replace(/[\[\]"]+/g, "")}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-400 italic">
                      No other members listed.
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Ratings Tab */}
          {activeTab === "ratings" && (
            <div className="space-y-8 animate-fade-in max-w-7xl mx-auto">
              <div className="bg-blue-500/20 border border-white/20 rounded-2xl p-8 shadow-lg">
                {/* Average Rating + Button */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                  <h2 className="text-2xl font-bold font-bebas tracking-wider text-white flex items-center gap-3">
                    <MessageCircle className="w-6 h-6 text-blue-500" />
                    Fan Ratings & Reviews
                  </h2>

                  {avgRating !== undefined && (
                    <div className="text-center font-roboto bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl p-4 border border-yellow-100">
                      <div className="text-3xl font-bold text-yellow-600 mb-1">
                        {avgRating}
                      </div>
                      <div className="flex justify-center mb-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-5 h-5 ${
                              star <= Math.round(avgRating || 0)
                                ? "fill-yellow-400 text-yellow-400"
                                : "text-gray-300"
                            }`}
                          />
                        ))}
                      </div>
                      <p className="text-sm text-gray-600">
                        {team.fanRatings?.length || 0} review
                        {(team.fanRatings?.length || 0) !== 1 ? "s" : ""}
                      </p>
                    </div>
                  )}
                </div>

                {/* Add Rating Button */}
                <div className="mb-6">
                  <button
                    onClick={() => setShowRatingModal(true)}
                    className="w-full font-bebas tracking-wider sm:w-auto px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-300 font-semibold flex items-center justify-center gap-2"
                  >
                    <Star className="w-5 h-5" />
                    Add Your Rating
                  </button>
                </div>

                {/* Ratings List */}
                {team.fanRatings && team.fanRatings.length > 0 ? (
                  <div className="space-y-4 font-roboto max-h-96 overflow-y-auto scrollbar-hide">
                    {team.fanRatings.map((rating, index) => (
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
                          <span className="text-sm text-gray-500 mr-5">
                            {new Date(rating.createdAt).toLocaleDateString()}
                          </span>
                        </div>

                        {/* Fan Info */}
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-3">
                            {rating.fan?.profilePicture ? (
                              <img
                                src={rating.fan.profilePicture}
                                alt={rating.fan?.fullName || "Fan"}
                                className="w-8 h-8 rounded-full object-cover"
                                onError={(e) => {
                                  e.currentTarget.style.display = "none";
                                  e.currentTarget.nextSibling.style.display =
                                    "flex";
                                }}
                              />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-neutral-700 flex items-center justify-center">
                                <User className="w-5 h-5 text-white" />
                              </div>
                            )}
                            <span className="text-sm font-medium text-black">
                              {rating.fan?.fullName || "Anonymous Fan"}
                            </span>
                          </div>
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
                    <h3 className="text-xl font-semibold text-gray-600 mb-2">
                      No Reviews Yet
                    </h3>
                    <p className="text-gray-500 mb-4">
                      Be the first to rate this team!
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
        </div>

        {/* Rating Modal */}
        <RatingModal
          showRatingModal={showRatingModal}
          setShowRatingModal={setShowRatingModal}
          team={team}
          newRating={newRating}
          setNewRating={setNewRating}
          handleRatingSubmit={handleRatingSubmit}
          submittingRating={submittingRating}
        />
      </div>
      <Footer />
    </>
  );
};

export default TeamProfile;
