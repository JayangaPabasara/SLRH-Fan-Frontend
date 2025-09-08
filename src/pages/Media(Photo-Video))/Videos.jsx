import React, { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ArrowLeft, ArrowRight, Play, Filter } from "lucide-react";
import { toast } from "react-toastify";
import NavBar from "../../components/layout/NavBar";
import Footer from "../../components/layout/Footer";
import api from "../../utils/api";

const Videos = () => {
  const [videos, setVideos] = useState([]);
  const [highlights, setHighlights] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");

  const [showFilterModal, setShowFilterModal] = useState(false);

  // Lightbox state
  const [selected, setSelected] = useState(null);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  // local video API wrapper
  const videoAPI = {
    getPublicVideos: async (params = {}) => {
      const q = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== "") q.append(k, v);
      });
      const resp = await api.get(`/video/public?${q.toString()}`);
      return resp.data;
    },
  };

  const buildCategories = (items) => {
    const cats = [...new Set(items.map((v) => v.category).filter(Boolean))];
    setCategories(cats);
  };

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const resp = await videoAPI.getPublicVideos({
        search: search || "",
        category: categoryFilter || "",
        limit: 100,
        page: 1,
      });

      const items = Array.isArray(resp)
        ? resp
        : Array.isArray(resp.data)
        ? resp.data
        : resp.data?.data ?? resp.data ?? [];

      setVideos(items);
      buildCategories(items);
    } catch (err) {
      console.error("Failed to fetch videos", err);
      toast.error("Failed to load videos");
    } finally {
      setLoading(false);
    }
  }, [search, categoryFilter]);

  const fetchHighlights = useCallback(async () => {
    try {
      // fetch a reasonable amount and filter highlights
      const resp = await videoAPI.getPublicVideos({ limit: 50, page: 1 });
      const items = Array.isArray(resp)
        ? resp
        : Array.isArray(resp.data)
        ? resp.data
        : resp.data?.data ?? resp.data ?? [];
      const highlighted = items.filter((v) => v.isHighlight);
      setHighlights(highlighted);
    } catch (err) {
      console.error("Failed to fetch highlights", err);
    }
  }, []);

  useEffect(() => {
    fetchAll();
    fetchHighlights();
  }, [fetchAll, fetchHighlights]);

  // Lightbox handlers
  const openLightboxFromList = (listKey, index) => {
    const list = listKey === "highlights" ? highlights : videos;
    const video = list[index];
    if (!video) return;
    setSelected({ index, listKey, video });
    setIsLightboxOpen(true);
  };

  const closeLightbox = () => {
    setIsLightboxOpen(false);
    setSelected(null);
  };

  const navigateLightbox = (dir) => {
    if (!selected) return;
    const list = selected.listKey === "highlights" ? highlights : videos;
    if (!list || list.length === 0) return;
    const nextIndex = (selected.index + dir + list.length) % list.length;
    setSelected({
      index: nextIndex,
      listKey: selected.listKey,
      video: list[nextIndex],
    });
  };

  useEffect(() => {
    if (!isLightboxOpen) return;
    const handler = (e) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") navigateLightbox(-1);
      if (e.key === "ArrowRight") navigateLightbox(1);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isLightboxOpen, selected, videos, highlights]);

  // Helpers
  const getYouTubeId = (url = "") => {
    const ytMatch = url.match(
      /(?:youtube\.com\/(?:watch\?v=|embed\/|v\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/
    );
    return ytMatch ? ytMatch[1] : null;
  };

  const getThumbnail = (video) => {
    if (video.thumbnail) return video.thumbnail;
    const id = getYouTubeId(video.youtubeEmbedUrl || video.youtubeUrl || "");
    if (id) return `https://img.youtube.com/vi/${id}/hqdefault.jpg`;
    return "/images/default-video.jpg";
  };

  const safeEmbedUrl = (video) => {
    return video.youtubeEmbedUrl || video.embedUrl || video.url || "";
  };

  return (
    <>
      <NavBar />
      <div className="min-h-screen mt-18 bg-neutral-900 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center"
          >
            <h1 className="text-3xl font-bebas tracking-wider font-bold text-white mb-3">
              Videos
            </h1>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Official and embedded videos (YouTube, Facebook, etc). Click a
              card to play in a lightbox.
            </p>
          </motion.div>

          {/* Filters - Mobile */}
          <div className="md:hidden mt-8">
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
                  placeholder="Search videos..."
                  className="w-full rounded-2xl border border-gray-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 px-4 py-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-600 focus:border-purple-600 transition-all"
                />
              </div>
            </div>
          </div>

          {/* Filters - Desktop */}
          <div className="hidden md:block mt-8 bg-white dark:bg-neutral-800 rounded-3xl p-6 shadow-xl border border-gray-200 dark:border-neutral-700">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Category
                </label>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="w-full rounded-xl border border-gray-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 px-4 py-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-600 focus:border-purple-600 transition-all"
                >
                  <option value="">All Categories</option>
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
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
                  placeholder="Search videos, creators or tags..."
                  className="w-full rounded-xl border border-gray-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 px-4 py-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-600 focus:border-purple-600 transition-all"
                />
              </div>

              <div className="flex items-end gap-3">
                <button
                  onClick={() => {
                    setSearch("");
                    setCategoryFilter("");
                  }}
                  className="w-full px-6 py-3 rounded-xl bg-gray-100 dark:bg-neutral-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-neutral-600 font-medium transition-all"
                >
                  Reset
                </button>
                <button
                  onClick={() => {
                    fetchAll();
                    fetchHighlights();
                  }}
                  className="w-full px-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:from-purple-700 transition-all cursor-pointer"
                >
                  Refresh
                </button>
              </div>
            </div>
          </div>

          {/* Highlight */}
          {highlights.length > 0 && (
            <section className="mt-10">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bebas text-white">
                  Highlight Videos
                </h3>
                <p className="text-sm text-gray-400">
                  {highlights.length} highlights
                </p>
              </div>

              <div className="flex gap-3 overflow-x-auto pb-2">
                {highlights.map((h, i) => (
                  <motion.button
                    key={`${h._id || i}`}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => openLightboxFromList("highlights", i)}
                    className="rounded-xl flex-shrink-0 w-56 h-32 overflow-hidden cursor-pointer bg-neutral-800 border border-neutral-700 relative"
                    style={{ boxShadow: "0 6px 18px rgba(0,0,0,0.6)" }}
                  >
                    <img
                      src={getThumbnail(h)}
                      alt={h.title || `highlight-${i}`}
                      className="w-full h-full object-cover"
                      onError={(e) =>
                        (e.currentTarget.src = "/images/default-video.jpg")
                      }
                    />
                    <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                      <Play className="w-8 h-8 text-white" />
                    </div>
                    <div className="absolute left-3 bottom-3 text-white text-sm font-medium">
                      {h.title}
                    </div>
                  </motion.button>
                ))}
              </div>
            </section>
          )}

          {/* Videos */}
          <section className="mt-10">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bebas text-white">All Videos</h3>
              <p className="text-sm text-gray-400">{videos.length} videos</p>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600" />
              </div>
            ) : videos.length === 0 ? (
              <div className="text-center py-20 text-gray-400">
                No videos found
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {videos.map((v, i) => (
                  <motion.div
                    key={v._id || i}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileHover={{ y: -6 }}
                    className="bg-white dark:bg-neutral-800 rounded-2xl shadow-lg overflow-hidden border border-gray-100 dark:border-neutral-700"
                  >
                    <div
                      className="relative h-48 w-full overflow-hidden cursor-pointer"
                      onClick={() => openLightboxFromList("videos", i)}
                    >
                      <img
                        src={getThumbnail(v)}
                        alt={v.title}
                        className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                        onError={(e) =>
                          (e.currentTarget.src = "/images/default-video.jpg")
                        }
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                      <div className="absolute left-4 bottom-4 text-white">
                        <div className="font-bold text-lg">{v.title}</div>
                        <div className="text-xs text-gray-200">
                          {v.category ?? "General"}
                        </div>
                      </div>
                      <div className="absolute right-4 top-4 bg-black/40 px-2 py-1 rounded-full text-xs text-white">
                        {v.visibility ?? "Public"}
                      </div>
                    </div>

                    <div className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2">
                          {v.description ?? ""}
                        </div>
                        <div className="text-xs text-gray-400">
                          {new Date(v.createdAt).toLocaleDateString()}
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="text-xs text-gray-400">
                          {v.videoCreator ?? ""}
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => openLightboxFromList("videos", i)}
                            className="px-3 py-1 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 text-white text-xs flex items-center gap-2 cursor-pointer"
                          >
                            <Play className="w-3 h-3" /> Play
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      <Footer />

      {/* Lightbox */}
      <AnimatePresence>
        {isLightboxOpen && selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div
              className="absolute inset-0 bg-black/80"
              onClick={closeLightbox}
            />
            <motion.div
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 30, opacity: 0 }}
              className="relative max-w-4xl w-full my-[10px] max-h-[calc(100vh-20px)] overflow-y-auto scrollbar-hide rounded-2xl"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="text-white text-sm">
                  {selected.video?.title}
                </div>
                <button
                  onClick={closeLightbox}
                  className="p-2 rounded-full bg-white/10 text-white cursor-pointer"
                >
                  <X />
                </button>
              </div>

              <div className="relative bg-neutral-900 rounded-2xl overflow-hidden">
                {/* Left / right controls */}
                <button
                  onClick={() => navigateLightbox(-1)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 text-white z-20"
                >
                  <ArrowLeft />
                </button>
                <button
                  onClick={() => navigateLightbox(1)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 text-white z-20"
                >
                  <ArrowRight />
                </button>

                <div className="w-full aspect-video bg-black">
                  {safeEmbedUrl(selected.video) ? (
                    <iframe
                      title={selected.video.title || "video-player"}
                      src={safeEmbedUrl(selected.video)}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                      allowFullScreen
                      frameBorder="0"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white">
                      <p>No playable embed URL provided for this video.</p>
                    </div>
                  )}
                </div>

                <div className="p-4 text-left text-sm text-gray-200">
                  <div className="font-medium">{selected.video.title}</div>
                  <div className="text-xs text-gray-400">
                    {selected.video.category} •{" "}
                    {selected.video.videoCreator
                      ? `${selected.video.videoCreator} • `
                      : ""}
                    {selected.video.tags?.length
                      ? selected.video.tags.join(", ") + " • "
                      : ""}
                    {selected.video.createdAt
                      ? new Date(selected.video.createdAt).toLocaleString()
                      : ""}
                  </div>
                  <p className="mt-2 text-gray-300">
                    {selected.video.description}
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Filter Modal */}
      <AnimatePresence>
        {showFilterModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div
              className="absolute inset-0 bg-black/60"
              onClick={() => setShowFilterModal(false)}
            />
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              className="relative bg-white dark:bg-neutral-800 rounded-2xl p-6 w-full max-w-md mx-auto shadow-xl"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200">
                  Filters
                </h2>
                <button
                  onClick={() => setShowFilterModal(false)}
                  className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-neutral-700 cursor-pointer"
                >
                  <X className="w-5 h-5 text-gray-500 dark:text-gray-300" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Category
                  </label>
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="w-full rounded-xl border border-gray-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 px-4 py-3 text-gray-900 dark:text-white"
                  >
                    <option value="">All Categories</option>
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {c}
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
                    placeholder="Search videos..."
                    className="w-full rounded-xl border border-gray-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 px-4 py-3 text-gray-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => {
                    setSearch("");
                    setCategoryFilter("");
                  }}
                  className="w-full px-6 py-3 rounded-xl bg-gray-100 dark:bg-neutral-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-neutral-600 font-medium transition-all"
                >
                  Reset
                </button>
                <button
                  onClick={() => {
                    fetchAll();
                    fetchHighlights();
                    setShowFilterModal(false);
                  }}
                  className="w-full px-6 py-3 rounded-xl cursor-pointer bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:from-purple-700 transition-all"
                >
                  Apply
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Videos;
