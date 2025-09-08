import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import NavBar from "../../components/layout/NavBar";
import Footer from "../../components/layout/Footer";
import Header from "../../components/layout/Header";
import { raceAPI, raceResultAPI } from "../../utils/api";
import { motion } from "framer-motion";
import {
  Calendar,
  MapPin,
  User,
  Trophy,
  Flag,
  Star,
  MessageCircle,
  Users,
  Timer,
} from "lucide-react";
import HeaderImage from "../../assets/images/raceScheduleHeader.jpg";
import { toast } from "react-toastify";

const PastRaceArchive = () => {
  const { id } = useParams();
  const [race, setRace] = useState(null);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState("");
  const [isSubmittingRating, setIsSubmittingRating] = useState(false);

  useEffect(() => {
    if (id) {
      fetchRaceDetails();
      fetchRaceResults();
    }
  }, [id]);

  const fetchRaceDetails = async () => {
    try {
      const response = await raceAPI.getRaceWithDetails(id);
      setRace(response.data);
    } catch (error) {
      console.error("Error fetching race details:", error);
    }
  };

  const fetchRaceResults = async () => {
    try {
      const response = await raceResultAPI.getResultsByRaceId(id);
      setResults(response.data || []);
      console.log("Fetched race results:", response.data);
    } catch (error) {
      console.error("Error fetching race results:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitRating = async (e) => {
    e.preventDefault();
    setIsSubmittingRating(true);

    try {
      const fanUser = localStorage.getItem("slrhUser");
      let userId = null;

      if (fanUser) {
        const parsedUser = JSON.parse(fanUser);
        userId = parsedUser.userId;
      }

      console.log("Submitting rating with userId:", userId);

      if (!userId) {
        toast.info("Please login to submit a rating.");
        setIsSubmittingRating(false);
        return;
      }

      await raceAPI.addRating(id, {
        rating: newRating,
        comment: newComment.trim(),
        userId,
      });

      // Refresh race details
      await fetchRaceDetails();
      setNewComment("");
      setNewRating(5);
    } catch (error) {
      console.error("Error submitting rating:", error);
      toast.error("Failed to submit rating. Please try again.");
    } finally {
      setIsSubmittingRating(false);
    }
  };

  const renderStars = (rating, interactive = false, onStarClick = null) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-5 h-5 ${
              star <= rating
                ? "fill-yellow-400 text-yellow-400"
                : "text-gray-400"
            } ${interactive ? "cursor-pointer hover:text-yellow-300" : ""}`}
            onClick={() => interactive && onStarClick && onStarClick(star)}
          />
        ))}
      </div>
    );
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getPositionColor = (position) => {
    switch (position) {
      case 1:
        return "text-yellow-400";
      case 2:
        return "text-gray-300";
      case 3:
        return "text-amber-600";
      default:
        return "text-gray-400";
    }
  };

  if (loading) {
    return (
      <>
        <NavBar />
        <main className="mt-18 bg-neutral-900 min-h-screen flex items-center justify-center">
          <div className="text-white text-xl">Loading race details...</div>
        </main>
        <Footer />
      </>
    );
  }

  if (!race) {
    return (
      <>
        <NavBar />
        <main className="mt-18 bg-neutral-900 min-h-screen flex items-center justify-center">
          <div className="text-white text-xl">Race not found.</div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <NavBar />
      <main className="mt-18 bg-neutral-900 min-h-screen">
        {/* Header Section */}
        <Header
          backgroundImage={race.banner || HeaderImage}
          title={race.name}
          subtitle={`${race.category} • ${formatDate(race.date)}`}
        />

        {/* Race Details and Results Section */}
        <section className="w-full px-6 lg:px-19 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left Side - Race Details */}
            <motion.div
              className="space-y-6"
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="bg-neutral-800/50 backdrop-blur rounded-2xl p-6 border border-white/10">
                <h2 className="text-2xl font-bebas tracking-wider text-white mb-6 flex items-center gap-3">
                  <Flag className="w-6 h-6 text-blue-400" />
                  Race Details
                </h2>

                <div className="space-y-4">
                  <div className="flex items-center gap-3 text-gray-300">
                    <Calendar className="w-5 h-5 text-blue-400" />
                    <span className="font-montserrat">
                      {formatDate(race.date)} at {race.startTime}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-gray-300">
                    <MapPin className="w-5 h-5 text-green-400" />
                    <span className="font-montserrat">
                      {race.trackName}, {race.location}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-gray-300">
                    <User className="w-5 h-5 text-purple-400" />
                    <span className="font-montserrat">
                      Race Director: {race.raceDirectorName}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-gray-300">
                    <Timer className="w-5 h-5 text-orange-400" />
                    <span className="font-montserrat">
                      Duration: {race.duration}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-gray-300">
                    <Users className="w-5 h-5 text-cyan-400" />
                    <span className="font-montserrat">
                      Participants: {results.length} drivers
                    </span>
                  </div>

                  {race.weatherCondition && (
                    <div className="flex items-center gap-3 text-gray-300">
                      <span className="w-5 h-5 text-center">🌤️</span>
                      <span className="font-montserrat">
                        {race.weatherCondition}
                        {race.temperature && ` • ${race.temperature}°C`}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>

            {/* Right Side - Race Results */}
            <motion.div
              className="space-y-6"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <div className="bg-neutral-800/50 backdrop-blur rounded-2xl p-6 border border-white/10">
                <h2 className="text-2xl font-bebas tracking-wider text-white mb-6 flex items-center gap-3">
                  <Trophy className="w-6 h-6 text-yellow-400" />
                  Race Results
                </h2>

                <div className="space-y-3 max-h-96 overflow-y-auto scrollbar-hide pr-2">
                  {results.map((result, index) => (
                    <motion.div
                      key={result._id}
                      className="flex items-center justify-between p-4 bg-neutral-700/30 rounded-lg hover:bg-neutral-700/50 transition-colors"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                    >
                      <div className="flex items-center gap-4">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center font-bold font-roboto text-sm ${
                            result.finishingPosition <= 3
                              ? "bg-gradient-to-r from-yellow-400 to-orange-500 text-black"
                              : "bg-neutral-600 text-white"
                          }`}
                        >
                          {result.finishingPosition}
                        </div>

                        <div>
                          <h3 className="text-white font-semibold font-montserrat">
                            {result.player?.name || result.playerName}
                          </h3>
                          <p className="text-gray-400 font-montserrat text-sm">
                            Team: {result.player?.teamName || "Independent"}
                          </p>
                        </div>
                      </div>

                      <div className="text-right">
                        <p className="text-gray-300 font-montserrat text-sm">
                          {result.totalTime}
                        </p>
                        <p className="text-gray-500 text-xs">
                          Best: {result.bestLapTime}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Rating Section */}
        <section className="w-full px-6 lg:px-19 py-8">
          <motion.div
            className="bg-neutral-800/50 backdrop-blur rounded-2xl p-6 border border-white/10"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <h2 className="text-2xl font-bebas tracking-wider text-white mb-6 flex items-center gap-3">
              <Star className="w-6 h-6 text-yellow-400" />
              Review & Rating
            </h2>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Rating Summary */}
              <div className="space-y-6">
                <div className="text-center">
                  <div className="text-4xl font-bold text-white mb-2">
                    {race.averageRating || 0}
                  </div>
                  <div className="flex justify-center mb-2">
                    {renderStars(Math.round(race.averageRating || 0))}
                  </div>
                  <p className="text-gray-400 font-montserrat">
                    Average Rating
                  </p>
                </div>

                {/* Rating Distribution */}
                <div className="space-y-2">
                  {[5, 4, 3, 2, 1].map((stars) => (
                    <div key={stars} className="flex items-center gap-3">
                      <div className="flex items-center gap-1">
                        <span className="text-yellow-400 text-sm">{stars}</span>
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      </div>
                      <div className="flex-1 bg-neutral-700 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-cyan-400 to-blue-500 h-2 rounded-full transition-all duration-500"
                          style={{
                            width: `${race.ratingPercentages?.[stars] || 0}%`,
                          }}
                        />
                      </div>
                      <span className="text-gray-400 text-sm w-8">
                        {race.ratingPercentages?.[stars] || 0}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Add Rating Form */}
              <div>
                <h3 className="text-lg font-semibold text-white mb-4 font-bebas tracking-wider">
                  Rate Your Experience Here
                </h3>
                <form onSubmit={handleSubmitRating} className="space-y-4">
                  <div>
                    <label className="block text-gray-300 mb-2 font-montserrat">
                      Your Rating:
                    </label>
                    {renderStars(newRating, true, setNewRating)}
                  </div>

                  <div>
                    <label className="block text-gray-300 mb-2 font-montserrat">
                      Comment (Optional):
                    </label>
                    <textarea
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      className="w-full p-3 rounded-lg bg-neutral-700 border border-neutral-600 text-white font-montserrat resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                      rows="3"
                      placeholder="Share your thoughts about this race..."
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmittingRating}
                    className="px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg font-semibold hover:from-blue-600 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed font-montserrat"
                  >
                    {isSubmittingRating ? "Submitting..." : "Submit Rating"}
                  </button>
                </form>
              </div>
            </div>

            {/* Reviews */}
            <div className="mt-8">
              <h3 className="text-lg font-semibold text-white mb-4 font-bebas tracking-wider flex items-center gap-2">
                <MessageCircle className="w-5 h-5" />
                Reviews ({race.totalRatings || 0})
              </h3>

              <div className="space-y-4 max-h-80 overflow-y-auto scrollbar-hide">
                {race.fanRatings && race.fanRatings.length > 0 ? (
                  race.fanRatings
                    .slice()
                    .reverse()
                    .map((rating, index) => (
                      <motion.div
                        key={index}
                        className="p-4 bg-neutral-700/30 rounded-lg"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: index * 0.1 }}
                      >
                        <div className="flex items-start gap-3">
                          {rating.userId?.profilePicture ? (
                            <img
                              src={rating.userId.profilePicture}
                              alt={rating.userId.fullName || "User"}
                              className="w-10 h-10 rounded-full object-cover"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-neutral-700 flex items-center justify-center">
                              <User className="w-6 h-6 text-gray-500" />
                            </div>
                          )}

                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h4 className="text-white font-semibold font-montserrat">
                                {rating.userId?.fullName || "Anonymous"}
                              </h4>
                              {renderStars(rating.rating)}
                            </div>
                            {rating.comment && (
                              <p className="text-gray-300 font-montserrat">
                                {rating.comment}
                              </p>
                            )}
                            <p className="text-gray-500 text-xs mt-2">
                              {new Date(rating.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    ))
                ) : (
                  <p className="text-gray-400 font-montserrat text-center py-8">
                    No reviews yet. Be the first to rate this race!
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        </section>
      </main>
      <Footer />
    </>
  );
};

export default PastRaceArchive;
