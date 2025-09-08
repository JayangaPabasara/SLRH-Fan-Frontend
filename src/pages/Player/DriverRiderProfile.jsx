import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { playersAPI } from "../../utils/api";
import NavBar from "../../components/layout/NavBar";
import Footer from "../../components/layout/Footer";
import "./DriverRiderProfile.css";
import {
  Star,
  Trophy,
  Calendar,
  MapPin,
  Phone,
  Award,
  Target,
  Users,
  Image as ImageIcon,
  Video,
  MessageCircle,
  ChevronLeft,
  ChevronRight,
  Heart,
  Share2,
  Flag,
  ArrowLeft,
  Shield,
  Clipboard,
  User,
  Handshake,
  Activity,
} from "lucide-react";
import {
  FaBirthdayCake,
  FaCoins,
  FaFlagCheckered,
  FaGlobe,
  FaIdCard,
} from "react-icons/fa";
import { toast } from "react-toastify";
import RatingModal from "../../components/common/RatingModal";

const DriverRiderProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [player, setPlayer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [newRating, setNewRating] = useState({ rating: 5, comment: "" });
  const [isLiked, setIsLiked] = useState(false);
  const [submittingRating, setSubmittingRating] = useState(false);

  useEffect(() => {
    const fetchPlayer = async () => {
      if (!id) {
        setError("Player ID is required");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const response = await playersAPI.getPublicPlayerById(id);

        console.log("Fetched player data:", response);

        if (response && response.data) {
          setPlayer(response.data);
        } else {
          setError("Player data not found");
        }
      } catch (err) {
        console.error("Error fetching player:", err);
        setError(err.response?.data?.message || "Failed to load player data");
      } finally {
        setLoading(false);
      }
    };

    fetchPlayer();
  }, [id]);

  const handleRatingSubmit = async ({ rating, comment }) => {
    if (!rating || rating < 1 || rating > 5) {
      alert("Please select a valid rating (1-5 stars)");
      return;
    }

    try {
      setSubmittingRating(true);
      await playersAPI.addPublicRating(id, { rating, comment });

      // Refresh player data to get updated ratings
      const response = await playersAPI.getPublicPlayerById(id);
      if (response && response.data) {
        setPlayer(response.data);
      }

      setShowRatingModal(false);
      setNewRating({ rating: 5, comment: "" });
      toast.success("Thank you for your valuable rating.");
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

  const calculateAge = (dateOfBirth) => {
    if (!dateOfBirth) return "N/A";
    const today = new Date();
    const birth = new Date(dateOfBirth);
    let age = today.getFullYear() - birth.getFullYear();
    const month = today.getMonth() - birth.getMonth();
    if (month < 0 || (month === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  const formatDate = (date) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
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

  const nextImage = () => {
    if (player.highlightPhotos && player.highlightPhotos.length > 0) {
      setCurrentImageIndex((prev) =>
        prev === player.highlightPhotos.length - 1 ? 0 : prev + 1
      );
    }
  };

  const prevImage = () => {
    if (player.highlightPhotos && player.highlightPhotos.length > 0) {
      setCurrentImageIndex((prev) =>
        prev === 0 ? player.highlightPhotos.length - 1 : prev - 1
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
            <p className="text-gray-600 text-lg">Loading player profile...</p>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  if (error || !player) {
    return (
      <>
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center mt-18">
          <div className="text-center max-w-md mx-auto px-4">
            <div className="bg-white rounded-2xl p-8 shadow-lg">
              <h1 className="text-2xl font-bold text-gray-800 mb-4">
                Player Not Found
              </h1>
              <p className="text-gray-600 mb-6">
                {error || "Unable to load player data"}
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
      </>
    );
  }

  const winRate =
    player.numberOfRacesParticipated > 0
      ? (
          ((player.numberOfFirstPlaces || 0) /
            player.numberOfRacesParticipated) *
          100
        ).toFixed(1)
      : 0;

  const avgPrizePerRace =
    player.numberOfRacesParticipated > 0
      ? (player.totalWinningPrizeAmount || 0) / player.numberOfRacesParticipated
      : 0;

  return (
    <>
      <NavBar />
      <div className="min-h-screen bg-neutral-900 text-gray-100 mt-18">
        {/* Hero Section */}
        <div className="relative bg-gradient-to-r from-blue-900 to-purple-900 text-white overflow-hidden">
          <div className="absolute inset-0 bg-black/40"></div>
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <div className="flex flex-col lg:flex-row items-center gap-8">
              <div className="relative group">
                <div className="w-48 h-48 rounded-full overflow-hidden border-4 border-white shadow-2xl transform group-hover:scale-105 transition-transform duration-300">
                  <img
                    src={player.profilePicture || "/images/default-profile.png"}
                    alt={player.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.src = "/images/default-profile.png";
                    }}
                  />
                </div>
                {player.isFeatured && (
                  <div className="absolute -top-2 -right-2 bg-yellow-400 text-yellow-900 rounded-full p-2 animate-pulse">
                    <Star className="w-6 h-6 fill-current" />
                  </div>
                )}
              </div>

              <div className="text-center lg:text-left flex-1">
                <h1 className="text-4xl font-bebas text-[#00FFFC] tracking-wider lg:text-6xl font-bold mb-4 animate-fade-in">
                  {player.name}
                </h1>
                <div className="flex font-roboto text-black flex-wrap justify-center lg:justify-start gap-4 mb-6">
                  <span className="bg-white bg-opacity-20 px-4 py-2 rounded-full text-lg backdrop-blur-sm">
                    <FaFlagCheckered className="w-4 h-4 inline mr-2" />
                    {player.raceCategory || "Racing Category"}
                  </span>
                  <span className="bg-white bg-opacity-20 px-4 py-2 rounded-full text-lg backdrop-blur-sm">
                    <Users className="w-4 h-4 inline mr-2" />
                    {player.teamName || player.team?.teamName || "Independent"}
                  </span>
                  <span className="bg-white bg-opacity-20 px-4 py-2 rounded-full text-lg backdrop-blur-sm">
                    <FaGlobe className="w-4 h-4 inline mr-2" />
                    {player.nationality || "N/A"}
                  </span>
                  <span className="bg-white bg-opacity-20 px-4 py-2 rounded-full text-lg backdrop-blur-sm">
                    <FaBirthdayCake className="w-4 h-4 inline mr-2" />
                    Age {calculateAge(player.dateOfBirth)}
                  </span>
                </div>

                {player.ratingSummary && (
                  <div className="flex font-roboto justify-center lg:justify-start items-center gap-6 mb-6">
                    <div className="flex items-center gap-2">
                      <Star className="w-6 h-6 fill-yellow-400 text-yellow-400" />
                      <span className="text-2xl font-bold">
                        {player.ratingSummary.ratingAvg?.toFixed(1) || "0.0"}
                      </span>
                      <span className="text-lg opacity-80">
                        ({player.ratingSummary.ratingCount || 0} reviews)
                      </span>
                    </div>
                  </div>
                )}

                <div className="flex font-roboto justify-center lg:justify-start gap-4">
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
                    <Star className="w-5 h-5" />
                    Rate Driver
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
          <div className="grid grid-cols-2 font-roboto lg:grid-cols-4 gap-4">
            {[
              {
                icon: Target,
                label: "Races",
                value: player.numberOfRacesParticipated || 0,
                color: "bg-blue-600",
              },
              {
                icon: Trophy,
                label: "Trophies",
                value: player.numberOfTrophies || 0,
                color: "bg-yellow-600",
              },
              {
                icon: Award,
                label: "First Places",
                value: player.numberOfFirstPlaces || 0,
                color: "bg-green-600",
              },
              {
                icon: FaCoins,
                label: "Prize Money",
                value: formatCurrency(player.totalWinningPrizeAmount || 0),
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
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
          <div className="bg-neutral-800 font-roboto rounded-2xl shadow-lg overflow-hidden border border-neutral-700">
            <div className="flex overflow-x-auto">
              {[
                { id: "overview", label: "Overview" },
                { id: "achievements", label: "Achievements" },
                { id: "highlights", label: "Highlights" },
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
            <div className="grid lg:grid-cols-3 gap-8 animate-fade-in">
              {/* Personal Information */}
              <div className="lg:col-span-2 space-y-8">
                <div className="bg-blue-500/10 border border-white/20 rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300">
                  <h2 className="text-2xl font-bebas tracking-wider font-bold text-white mb-6 flex items-center gap-3">
                    <User className="w-6 h-6 text-blue-600" />
                    Personal Information
                  </h2>
                  <div className="grid font-montserrat md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <Calendar className="w-5 h-5 text-gray-500" />
                        <div>
                          <p className="text-sm text-gray-500">Date of Birth</p>
                          <p className="font-semibold">
                            {formatDate(player.dateOfBirth)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Flag className="w-5 h-5 text-gray-500" />
                        <div>
                          <p className="text-sm text-gray-500">Nationality</p>
                          <p className="font-semibold">
                            {player.nationality || "N/A"}
                          </p>
                        </div>
                      </div>
                      {player.contactNumber && (
                        <div className="flex items-center gap-3">
                          <Phone className="w-5 h-5 text-gray-500" />
                          <div>
                            <p className="text-sm text-gray-500">Contact</p>
                            <p className="font-semibold">
                              {player.contactNumber}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="space-y-4">
                      {(player.addressLineOne || player.city) && (
                        <div className="flex items-start gap-3">
                          <MapPin className="w-5 h-5 text-gray-500 mt-1" />
                          <div>
                            <p className="text-sm text-gray-500">Address</p>
                            <div className="font-semibold">
                              {player.addressLineOne && (
                                <div>{player.addressLineOne}</div>
                              )}
                              {player.addressLineTwo && (
                                <div>{player.addressLineTwo}</div>
                              )}
                              {(player.city || player.postalCode) && (
                                <div>
                                  {player.city} {player.postalCode}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* License & Medical */}
                <div className="bg-blue-500/10 border border-white/20 rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300">
                  <h2 className="text-2xl font-bold font-bebas tracking-wider text-white mb-6 flex items-center gap-3">
                    <FaIdCard className="w-6 h-6 text-green-600" />
                    License & Medical
                  </h2>
                  <div className="grid font-montserrat md:grid-cols-2 gap-8">
                    <div>
                      <h3 className="text-lg font-semibold mb-4 text-blue-600 flex items-center gap-2">
                        <Clipboard className="w-5 h-5" />
                        License Details
                      </h3>
                      {player.licenseSerialNumber && (
                        <>
                          <p className="text-sm text-gray-500 mb-2">
                            Serial Number
                          </p>
                          <p className="font-semibold mb-4 text-gray-500 font-mono bg-gray-100 px-3 py-2 rounded-lg">
                            {player.licenseSerialNumber}
                          </p>
                        </>
                      )}
                      {player.licenseCardImage && (
                        <div className="group">
                          <img
                            src={player.licenseCardImage}
                            alt="License Card"
                            className="w-full max-w-sm rounded-lg shadow-md hover:shadow-lg transition-all duration-300 group-hover:scale-105"
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                          />
                        </div>
                      )}
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold mb-4 text-green-600 flex items-center gap-2">
                        <Shield className="w-5 h-5" />
                        Medical Certificate
                      </h3>
                      <div className="space-y-3 mb-4">
                        {player.medicalIssueDate && (
                          <div>
                            <p className="text-sm text-gray-500">Issue Date</p>
                            <p className="font-semibold">
                              {formatDate(player.medicalIssueDate)}
                            </p>
                          </div>
                        )}
                        {player.medicalDueDate && (
                          <div>
                            <p className="text-sm text-gray-500">Due Date</p>
                            <p className="font-semibold">
                              {formatDate(player.medicalDueDate)}
                            </p>
                          </div>
                        )}
                      </div>
                      {player.medicalReportImage && (
                        <div className="group">
                          <img
                            src={player.medicalReportImage}
                            alt="Medical Report"
                            className="w-full max-w-sm rounded-lg shadow-md hover:shadow-lg transition-all duration-300 group-hover:scale-105"
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Sidebar */}
              <div className="space-y-8">
                {/* Team & Sponsors */}
                <div className="bg-blue-500/20 border border-white/20 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300">
                  <h3 className="text-xl font-bold font-bebas tracking-wider text-white mb-4 flex items-center gap-2">
                    <Users className="w-5 h-5 text-blue-600" />
                    Team
                  </h3>
                  <div className="text-center mb-6">
                    <h4 className="text-lg font-roboto font-semibold text-blue-600 mb-2">
                      {player.teamName ||
                        player.team?.teamName ||
                        "Independent"}
                    </h4>
                  </div>
                  <h3 className="text-xl font-bold font-bebas tracking-wider text-white mb-4 flex items-center gap-2">
                    <Handshake className="w-5 h-5 text-yellow-400" />
                    Sponsors
                  </h3>
                  {player.sponsors && player.sponsors.length > 0 && (
                    <div className="font-montserrat">
                      <h5 className="font-semibold text-gray-500 mb-3">
                        Sponsors
                      </h5>
                      <div className="space-y-2">
                        {player.sponsors.map((sponsor, index) => (
                          <div
                            key={index}
                            className="bg-gradient-to-r from-gray-700 to-blue-700 text-gray-200 rounded-lg p-3 text-center hover:from-blue-700 hover:to-blue-600 transition-all duration-200 border border-gray-600"
                          >
                            {String(sponsor).replace(/[\[\]"]+/g, "")}
                          </div>
                        ))}
                      </div>
                    </div>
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
            <div className="space-y-8 animate-fade-in">
              <div className="grid md:grid-cols-2 gap-8">
                <div className="bg-blue-500/20 border border-white/20 rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300">
                  <h2 className="text-2xl font-bold font-bebas tracking-wider text-white mb-6 flex items-center gap-3">
                    <Trophy className="w-6 h-6 text-yellow-300" />
                    Best Achievements
                  </h2>
                  {player.bestAchievements &&
                  player.bestAchievements.length > 0 ? (
                    <div className="space-y-3 font-montserrat">
                      {player.bestAchievements.map((achievement, index) => (
                        <div
                          key={index}
                          className="flex items-center gap-3 p-4 bg-gradient-to-r from-yellow-700 to-orange-700 rounded-lg hover:shadow-md transition-all duration-200 border border-yellow-600"
                        >
                          <Award className="w-5 h-5 text-yellow-600 flex-shrink-0" />
                          <span className="font-medium text-gray-200">
                            {String(achievement).replace(/[\[\]"]+/g, "")}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 italic">
                      No achievements recorded yet.
                    </p>
                  )}
                </div>

                <div className="bg-blue-500/20 border border-white/20 rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300">
                  <h2 className="text-2xl font-bold font-bebas tracking-wider text-white mb-6 flex items-center gap-3">
                    <Trophy className="w-6 h-6 text-blue-500" />
                    Championships
                  </h2>
                  {player.championshipNames &&
                  player.championshipNames.length > 0 ? (
                    <div className="space-y-3 font-montserrat">
                      {player.championshipNames.map((championship, index) => (
                        <div
                          key={index}
                          className="flex items-center gap-3 p-4 bg-gradient-to-r from-purple-700 to-violet-700 rounded-lg border border-purple-600"
                        >
                          <Award className="w-5 h-5 text-blue-400 flex-shrink-0" />
                          <span className="font-medium text-gray-200">
                            {String(championship).replace(/[\[\]"]+/g, "")}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 italic">
                      No championships recorded yet.
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Highlights Tab */}
          {activeTab === "highlights" && (
            <div className="space-y-8 animate-fade-in">
              {/* Photo Gallery */}
              {player.highlightPhotos && player.highlightPhotos.length > 0 && (
                <div className="bg-blue-500/20 border border-white/20 rounded-2xl p-8 shadow-lg">
                  <h2 className="text-2xl font-bold font-bebas tracking-wider text-white mb-6 flex items-center gap-3">
                    <ImageIcon className="w-6 h-6 text-green-500" />
                    Photo Gallery
                  </h2>
                  <div className="relative">
                    <div className="aspect-video rounded-xl overflow-hidden mb-4 bg-gray-100">
                      <img
                        src={player.highlightPhotos[currentImageIndex]}
                        alt={`Highlight ${currentImageIndex + 1}`}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                        onError={(e) => {
                          e.currentTarget.src = "/images/default-highlight.png";
                        }}
                      />
                    </div>
                    {player.highlightPhotos.length > 1 && (
                      <div className="flex justify-between items-center">
                        <button
                          onClick={prevImage}
                          className="p-2 bg-black bg-opacity-50 text-white rounded-full hover:bg-opacity-70 transition-all duration-200"
                        >
                          <ChevronLeft className="w-5 h-5" />
                        </button>
                        <div className="flex gap-2">
                          {player.highlightPhotos.map((_, index) => (
                            <button
                              key={index}
                              onClick={() => setCurrentImageIndex(index)}
                              className={`w-3 h-3 rounded-full transition-all duration-200 ${
                                index === currentImageIndex
                                  ? "bg-blue-600"
                                  : "bg-gray-300 hover:bg-gray-400"
                              }`}
                            />
                          ))}
                        </div>
                        <button
                          onClick={nextImage}
                          className="p-2 bg-black bg-opacity-50 text-white rounded-full hover:bg-opacity-70 transition-all duration-200"
                        >
                          <ChevronRight className="w-5 h-5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Video Gallery */}
              {player.highlightVideos && player.highlightVideos.length > 0 && (
                <div className="bg-blue-500/20 border border-white/20 rounded-2xl p-8 shadow-lg">
                  <h2 className="text-2xl font-bold font-bebas tracking-wider text-white mb-6 flex items-center gap-3">
                    <Video className="w-6 h-6 text-red-500" />
                    Video Highlights
                  </h2>
                  <div className="grid md:grid-cols-2 gap-6">
                    {player.highlightVideos.map((video, index) => (
                      <div
                        key={index}
                        className="aspect-video rounded-xl overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-300"
                      >
                        <iframe
                          src={video}
                          className="w-full h-full"
                          frameBorder="0"
                          allowFullScreen
                          title={`Video ${index + 1}`}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* No Highlights Message */}
              {(!player.highlightPhotos ||
                player.highlightPhotos.length === 0) &&
                (!player.highlightVideos ||
                  player.highlightVideos.length === 0) && (
                  <div className="bg-neutral-900 rounded-2xl p-8 shadow-xl text-center max-w-sm mx-auto transform transition-all duration-500 hover:scale-105 hover:shadow-2xl">
                    <ImageIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-2xl font-semibold text-gray-100 mb-2 animate-fadeIn">
                      No Highlights Available
                    </h3>
                    <p className="text-gray-300 animate-fadeIn delay-200">
                      Check back later for photos and videos of this driver.
                    </p>
                  </div>
                )}
            </div>
          )}

          {/* Ratings Tab */}
          {activeTab === "ratings" && (
            <div className="space-y-8 animate-fade-in">
              <div className="bg-blue-500/20 border border-white/20 rounded-2xl p-8 shadow-lg">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                  <h2 className="text-2xl font-bold font-bebas tracking-wider text-white flex items-center gap-3">
                    <MessageCircle className="w-6 h-6 text-blue-500" />
                    Fan Ratings & Reviews
                  </h2>
                  {player.ratingSummary && (
                    <div className="text-center font-roboto bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl p-4 border border-yellow-100">
                      <div className="text-3xl font-bold text-yellow-600 mb-1">
                        {player.ratingSummary.ratingAvg?.toFixed(1) || "0.0"}
                      </div>
                      <div className="flex justify-center mb-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-5 h-5 ${
                              star <=
                              Math.round(player.ratingSummary.ratingAvg || 0)
                                ? "fill-yellow-400 text-yellow-400"
                                : "text-gray-300"
                            }`}
                          />
                        ))}
                      </div>
                      <p className="text-sm text-gray-600">
                        {player.ratingSummary.ratingCount || 0} review
                        {(player.ratingSummary.ratingCount || 0) !== 1
                          ? "s"
                          : ""}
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
                {player.ratings && player.ratings.length > 0 ? (
                  <div className="space-y-4 font-roboto max-h-96 overflow-y-auto scrollbar-hide">
                    {player.ratings.map((rating, index) => (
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
                            {formatDate(rating.createdAt)}
                          </span>
                        </div>

                        {/* Fan Info */}
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-3">
                            {rating.fan?.profilePicture ? (
                              <img
                                src={rating.fan.profilePicture}
                                alt={rating.fan?.name || "Fan"}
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
                              {rating.fan?.name || "Anonymous Fan"}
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
                      Be the first to rate this driver!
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
          isOpen={showRatingModal}
          onClose={() => setShowRatingModal(false)}
          onSubmit={handleRatingSubmit}
          submitting={submittingRating}
          title="Rate Driver"
        />
      </div>
      <Footer />
    </>
  );
};

export default DriverRiderProfile;
