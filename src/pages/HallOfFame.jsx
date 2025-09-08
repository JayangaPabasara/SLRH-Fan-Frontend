import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import NavBar from "../components/layout/NavBar";
import Footer from "../components/layout/Footer";
import Header from "../components/layout/Header";
import { standingsAPI, playersAPI, photoAPI, videosAPI } from "../utils/api";
import { motion, AnimatePresence } from "framer-motion";
import {
  Star,
  Medal,
  Image as ImageIcon,
  Video as VideoIcon,
  PlayCircle,
  X,
  Award,
} from "lucide-react";
import HeaderImage from "../assets/images/HallOfFameHeader.jpg";

const unwrap = (resp) => resp?.data ?? resp?.data?.data ?? resp ?? [];

const HallOfFame = () => {
  const navigate = useNavigate();

  const [topPlayers, setTopPlayers] = useState([]);
  const [featuredPlayers, setFeaturedPlayers] = useState([]);
  const [highlightVideos, setHighlightVideos] = useState([]);
  const [highlightPhotos, setHighlightPhotos] = useState([]);

  const [loading, setLoading] = useState(true);
  const [loadingFeatured, setLoadingFeatured] = useState(true);
  const [loadingVideos, setLoadingVideos] = useState(true);
  const [loadingPhotos, setLoadingPhotos] = useState(true);

  // Modals
  const [videoModal, setVideoModal] = useState(null);
  const [photoModal, setPhotoModal] = useState(null);

  // Fetch Top Players
  const fetchTopPlayers = async () => {
    try {
      const res = await standingsAPI.getTopPlayers(6);
      const payload = unwrap(res);
      if (Array.isArray(payload)) setTopPlayers(payload);
      else if (Array.isArray(payload.data)) setTopPlayers(payload.data);
      else setTopPlayers(payload || []);
    } catch (err) {
      console.error("Failed to fetch top players:", err);
      setTopPlayers([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch Featured Players
  const fetchFeaturedPlayers = async () => {
    try {
      setLoadingFeatured(true);
      const res = await playersAPI.getFeaturedPlayers({ limit: 12 });
      const payload = unwrap(res);
      const arr = Array.isArray(payload) ? payload : payload?.data ?? payload;
      const list = Array.isArray(arr) ? arr : [];
      const featured = list.filter((p) => {
        if (p == null) return false;
        const val = p.isFeatured;
        return val === true || String(val).toLowerCase() === "true";
      });
      setFeaturedPlayers(featured);
    } catch (err) {
      console.error("Failed to fetch featured players:", err);
      setFeaturedPlayers([]);
    } finally {
      setLoadingFeatured(false);
    }
  };

  // Fetch Highlight Videos
  const fetchHighlightVideos = async () => {
    try {
      setLoadingVideos(true);
      const res = await videosAPI.getHighlightVideos({ limit: 12 });
      const payload = unwrap(res);
      const arr = Array.isArray(payload) ? payload : payload?.data ?? payload;
      const list = Array.isArray(arr) ? arr : [];
      const highlights = list.filter((v) => {
        if (v == null) return false;
        const val = v.isHighlight;
        return val === true || String(val).toLowerCase() === "true";
      });
      setHighlightVideos(highlights);
    } catch (err) {
      console.error("Failed to fetch highlight videos:", err);
      setHighlightVideos([]);
    } finally {
      setLoadingVideos(false);
    }
  };

  // Fetch Highlight Photos
  const fetchHighlightPhotos = async () => {
    try {
      setLoadingPhotos(true);
      const res = await photoAPI.getHighlightPhotos();
      const payload = unwrap(res);
      const arr = Array.isArray(payload) ? payload : payload?.data ?? payload;
      setHighlightPhotos(Array.isArray(arr) ? arr : []);
    } catch (err) {
      console.error("Failed to fetch highlight photos:", err);
      setHighlightPhotos([]);
    } finally {
      setLoadingPhotos(false);
    }
  };

  useEffect(() => {
    fetchTopPlayers();
    fetchFeaturedPlayers();
    fetchHighlightVideos();
    fetchHighlightPhotos();
  }, []);

  // Video & Photo Modals
  const openVideoModal = (video) => setVideoModal(video);
  const closeVideoModal = () => setVideoModal(null);

  const openPhotoModal = (url) => setPhotoModal(url);
  const closePhotoModal = () => setPhotoModal(null);

  // YouTube ID helper
  const getYouTubeId = (embedUrl = "") => {
    try {
      const m =
        embedUrl.match(
          /(?:v=|\/embed\/|\/watch\/|\.be\/)([A-Za-z0-9_-]{6,})/
        ) ?? [];
      return m[1] ?? null;
    } catch {
      return null;
    }
  };

  const cleanString = (input) =>
    String(input ?? "")
      .replace(/[\[\]"]+/g, "")
      .trim();

  return (
    <div className="bg-neutral-900 text-white min-h-screen">
      <NavBar />
      <div className="mt-18">
        <Header
          backgroundImage={HeaderImage}
          title="Hall of Fame"
          subtitle="Celebrating the champions and their incredible journeys"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-14">
          {/* Top Players */}
          <section>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <Medal className="w-6 h-6 text-yellow-400" />
                <h2 className="text-3xl md:text-4xl font-bebas uppercase">
                  Top Players
                </h2>
              </div>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-10">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-purple-600" />
              </div>
            ) : topPlayers.length === 0 ? (
              <div className="text-center text-gray-400">No top players.</div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {topPlayers.map((pObj, idx) => {
                  const player = pObj.playerDoc ?? pObj;
                  return (
                    <motion.div
                      key={player._id || idx}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.08 }}
                      whileHover={{ y: -6 }}
                      className="bg-gradient-to-b from-black/30 to-white/3 rounded-2xl overflow-hidden shadow-xl border border-white/10 cursor-pointer"
                      onClick={() =>
                        navigate(`/people/player/profile/${player._id}`)
                      }
                    >
                      <div className="relative h-64">
                        <img
                          src={
                            player.profilePicture ||
                            "/images/default-player.jpg"
                          }
                          alt={player.name}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                        <div className="absolute left-4 bottom-4 text-left">
                          <div className="text-[#00FFFC] font-bold text-xl">
                            {player.name}
                          </div>
                          <div className="text-sm text-gray-200">
                            {player.teamName}
                          </div>
                        </div>
                        <div className="absolute right-4 top-4 bg-black/40 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                          <Star className="w-4 h-4 text-yellow-400" />
                          <span className="text-xs">Rank #{idx + 1}</span>
                        </div>
                      </div>

                      <div className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-sm text-gray-300">
                              Category
                            </div>
                            <div className="font-semibold">
                              {player.raceCategory}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-sm text-gray-300">
                              Trophies
                            </div>
                            <div className="text-yellow-400 font-semibold">
                              {player.numberOfTrophies ?? 0}
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Featured Drivers */}
          <section>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <Star className="w-6 h-6 text-pink-400" />
                <h2 className="text-3xl font-bebas">Featured Drivers</h2>
              </div>
            </div>

            {loadingFeatured ? (
              <div className="flex items-center justify-center py-6">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-500" />
              </div>
            ) : featuredPlayers.length === 0 ? (
              <div className="text-center text-gray-400">
                No featured drivers yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {featuredPlayers.map((player, idx) => (
                  <motion.div
                    key={player._id || idx}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.06 }}
                    className="bg-white/3 rounded-2xl overflow-hidden border border-white/10 shadow-md cursor-pointer"
                    onClick={() =>
                      navigate(`/people/player/profile/${player._id}`)
                    }
                  >
                    <div className="relative h-44">
                      <img
                        src={
                          player.profilePicture || "/images/default-player.jpg"
                        }
                        alt={player.name}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    </div>

                    <div className="p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-lg font-semibold">
                            {player.name}
                          </h3>
                          <div className="text-sm text-gray-300">
                            {player.teamName}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-xs text-gray-400">Races</div>
                          <div className="font-semibold">
                            {player.numberOfRacesParticipated ?? 0}
                          </div>
                        </div>
                      </div>

                      <div className="text-sm text-gray-300 line-clamp-3">
                        {player.raceCategory}
                      </div>

                      <div className="mt-3 text-xs text-gray-400">
                        <div>
                          <strong>Achievements:</strong>
                          {player.bestAchievements &&
                          player.bestAchievements.length > 0 ? (
                            <div className="space-y-3 font-montserrat mt-2">
                              {player.bestAchievements
                                .slice(0, 2)
                                .map((achievement, index) => (
                                  <div
                                    key={index}
                                    className="flex items-center gap-3 p-3 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg hover:shadow-md transition-all duration-200 border border-yellow-100"
                                  >
                                    <Award className="w-5 h-5 text-yellow-600 flex-shrink-0" />
                                    <span className="font-medium text-gray-500">
                                      {cleanString(achievement)}
                                    </span>
                                  </div>
                                ))}
                            </div>
                          ) : (
                            <div className="mt-2 text-gray-400"> — </div>
                          )}
                        </div>

                        <div className="mt-3">
                          <strong>Sponsors:</strong>
                          {player.sponsors && player.sponsors.length > 0 ? (
                            <div className="flex flex-wrap gap-2 mt-2">
                              {player.sponsors.slice(0, 3).map((s, i) => (
                                <span
                                  key={i}
                                  className="text-xs bg-white/5 px-2 py-1 rounded-full border border-white/10 text-gray-300"
                                >
                                  {cleanString(s)}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <div className="mt-2 text-gray-400"> — </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </section>

          {/* Highlight Videos */}
          <section>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <VideoIcon className="w-6 h-6 text-red-400" />
                <h2 className="text-3xl font-bebas">Highlight Videos</h2>
              </div>
            </div>

            {loadingVideos ? (
              <div className="flex items-center justify-center py-6">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500" />
              </div>
            ) : highlightVideos.length === 0 ? (
              <div className="text-center text-gray-400">
                No highlight videos.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {highlightVideos.map((v, idx) => {
                  const id = getYouTubeId(v.youtubeEmbedUrl);
                  const thumb = id
                    ? `https://img.youtube.com/vi/${id}/hqdefault.jpg`
                    : v.thumbnail || "/images/default-video.jpg";
                  return (
                    <motion.div
                      key={v._id || idx}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.06 }}
                      className="bg-white/5 rounded-2xl overflow-hidden border border-white/10 shadow-md cursor-pointer"
                      onClick={() => openVideoModal(v)}
                    >
                      <div className="relative h-48">
                        <img
                          src={thumb}
                          alt={v.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                          <PlayCircle className="w-16 h-16 text-white/90" />
                        </div>
                      </div>
                      <div className="p-3">
                        <div className="font-semibold">{v.title}</div>
                        <div className="text-xs text-gray-400 mt-1 line-clamp-2">
                          {v.description}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Highlight Photos */}
          <section>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <ImageIcon className="w-6 h-6 text-emerald-400" />
                <h2 className="text-3xl font-bebas">Highlight Photos</h2>
              </div>
            </div>

            {loadingPhotos ? (
              <div className="flex items-center justify-center py-6">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500" />
              </div>
            ) : highlightPhotos.length === 0 ? (
              <div className="text-center text-gray-400">
                No highlight photos yet.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {highlightPhotos.map((photo, idx) => {
                  const url = photo.url || photo.image || photo;
                  return (
                    <motion.div
                      key={photo._id || idx}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      whileHover={{ scale: 1.02 }}
                      className="rounded-xl overflow-hidden cursor-pointer"
                      onClick={() => openPhotoModal(url)}
                    >
                      <img
                        src={url}
                        alt={
                          photo.filename || photo.galleryTitle || `photo-${idx}`
                        }
                        className="w-full h-44 object-cover rounded-lg"
                      />
                    </motion.div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        <Footer />
      </div>

      {/* Video Modal */}
      <AnimatePresence>
        {videoModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div
              className="absolute inset-0 bg-black/80"
              onClick={closeVideoModal}
            />
            <motion.div
              initial={{ scale: 0.98, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.98, y: 20 }}
              className="relative w-full max-w-3xl bg-black rounded-2xl overflow-hidden"
            >
              <div className="flex items-center justify-between p-3">
                <div className="text-white font-semibold">
                  {videoModal.title}
                </div>
                <button
                  onClick={closeVideoModal}
                  className="p-2 rounded-md hover:bg-white/10"
                >
                  <X className="w-5 h-5 text-white" />
                </button>
              </div>

              <div className="aspect-video">
                <iframe
                  title={videoModal.title}
                  className="w-full h-full"
                  src={
                    videoModal.youtubeEmbedUrl.includes("embed")
                      ? videoModal.youtubeEmbedUrl
                      : videoModal.youtubeEmbedUrl.replace("watch?v=", "embed/")
                  }
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Photo Modal */}
      <AnimatePresence>
        {photoModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div
              className="absolute inset-0 bg-black/80"
              onClick={closePhotoModal}
            />
            <motion.div
              initial={{ scale: 0.98 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.98 }}
              className="relative w-full max-w-4xl bg-black rounded-2xl overflow-hidden"
            >
              <button
                onClick={closePhotoModal}
                className="absolute top-4 right-4 z-50 p-2 rounded-full bg-white/10"
              >
                <X className="w-5 h-5 text-white" />
              </button>
              <img
                src={photoModal}
                alt="highlight"
                className="w-full h-full object-contain max-h-[80vh]"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default HallOfFame;
