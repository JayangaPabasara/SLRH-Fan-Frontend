import React, { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ArrowLeft, ArrowRight, Image, Filter } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { photoAPI } from "../../utils/api";
import NavBar from "../../components/layout/NavBar";
import Footer from "../../components/layout/Footer";

const PhotoGallery = () => {
  const [galleries, setGalleries] = useState([]);
  const [highlights, setHighlights] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [categories, setCategories] = useState([]);
  const [selected, setSelected] = useState(null);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const navigate = useNavigate();

  // Fetch galleries and categories
  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const resp = await photoAPI.getPublicGalleries({
        search: search || "",
        category: categoryFilter || "",
        limit: 100,
      });
      const arr = resp?.data ?? resp;
      const items = Array.isArray(arr)
        ? arr
        : Array.isArray(resp?.data)
        ? resp.data
        : resp.data?.data ?? resp.data ?? [];
      setGalleries(items);

      const cats = [...new Set(items.map((g) => g.category).filter(Boolean))];
      setCategories(cats);
    } catch (err) {
      console.error("Error fetching galleries:", err);
      toast.error("Failed to load galleries");
    } finally {
      setLoading(false);
    }
  }, [search, categoryFilter]);

  const fetchHighlights = useCallback(async () => {
    try {
      const resp = await photoAPI.getHighlightPhotos();
      const pics = resp?.data ?? resp;
      setHighlights(Array.isArray(pics) ? pics : pics.data ?? []);
    } catch (err) {
      console.error("Error fetching highlights:", err);
    }
  }, []);

  useEffect(() => {
    fetchAll();
    fetchHighlights();
  }, [fetchAll, fetchHighlights]);

  // Lightbox open/close
  const openLightbox = (galleryIndex, imageIndex) => {
    const gallery = galleries[galleryIndex];
    const image = gallery?.pictures?.[imageIndex];
    if (!gallery || !image) return;
    setSelected({ galleryIndex, imageIndex, gallery, image });
    setIsLightboxOpen(true);
  };

  const openHighlightLightbox = (highlightIndex) => {
    const img = highlights[highlightIndex];
    if (!img) return;
    setSelected({
      galleryIndex: null,
      imageIndex: highlightIndex,
      gallery: {
        title: img.galleryTitle || "Highlights",
        pictures: highlights,
      },
      image: img,
      isHighlight: true,
    });
    setIsLightboxOpen(true);
  };

  const closeLightbox = () => {
    setIsLightboxOpen(false);
    setSelected(null);
  };

  const navigateLightbox = (dir) => {
    if (!selected) return;
    const { galleryIndex, imageIndex, gallery, isHighlight } = selected;

    if (isHighlight) {
      const newIndex =
        (imageIndex + dir + highlights.length) % highlights.length;
      setSelected((s) => ({
        ...s,
        imageIndex: newIndex,
        image: highlights[newIndex],
        gallery: { title: "Highlights", pictures: highlights },
      }));
      return;
    }

    const pictures = gallery.pictures || [];
    const next = (imageIndex + dir + pictures.length) % pictures.length;
    setSelected((s) => ({ ...s, imageIndex: next, image: pictures[next] }));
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
  }, [isLightboxOpen, selected, highlights]);

  return (
    <>
      <NavBar />
      <div className="min-h-screen mt-18 bg-neutral-900 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <h1 className="text-3xl font-bebas tracking-wider font-bold text-white mb-3">
              Photo Gallery
            </h1>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Browse official event galleries and highlights. Click any image to
              expand.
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
                  placeholder="Search galleries..."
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
                  placeholder="Search galleries..."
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
                  className="w-full px-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:from-purple-700 transition-all"
                >
                  Refresh
                </button>
              </div>
            </div>
          </div>

          {/* Highlight Photos */}
          {highlights.length > 0 && (
            <section className="mt-10">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bebas text-white">
                  Highlight Photos
                </h3>
                <p className="text-sm text-gray-400">
                  {highlights.length} highlight images
                </p>
              </div>

              <div className="flex gap-3 overflow-x-auto pb-2">
                {highlights.map((hp, i) => (
                  <motion.button
                    key={`${hp.filename}-${i}`}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => openHighlightLightbox(i)}
                    className="rounded-xl flex-shrink-0 w-44 h-28 overflow-hidden bg-neutral-800 border border-neutral-700"
                    style={{ boxShadow: "0 6px 18px rgba(0,0,0,0.6)" }}
                  >
                    <img
                      src={hp.url}
                      alt={hp.filename || hp.galleryTitle || `highlight-${i}`}
                      className="w-full h-full cursor-pointer object-cover"
                      onError={(e) => {
                        e.currentTarget.src = "/images/default-gallery.jpg";
                      }}
                    />
                  </motion.button>
                ))}
              </div>
            </section>
          )}

          {/* Galleries */}
          <section className="mt-10">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bebas text-white">Galleries</h3>
              <p className="text-sm text-gray-400">
                {galleries.length} galleries
              </p>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600" />
              </div>
            ) : galleries.length === 0 ? (
              <div className="text-center py-20 text-gray-400">
                No galleries found
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {galleries.map((g, gi) => (
                  <motion.div
                    key={g._id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileHover={{ y: -6 }}
                    className="bg-white dark:bg-neutral-800 rounded-2xl shadow-lg overflow-hidden border border-gray-100 dark:border-neutral-700"
                  >
                    <div className="relative h-52 w-full overflow-hidden">
                      <img
                        src={
                          g.pictures?.[0]?.url ?? "/images/default-gallery.jpg"
                        }
                        alt={g.title}
                        className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                        onError={(e) =>
                          (e.currentTarget.src = "/images/default-gallery.jpg")
                        }
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                      <div className="absolute left-4 bottom-4 text-white">
                        <div className="font-bold text-lg">{g.title}</div>
                        <div className="text-xs text-gray-200">
                          {g.category ?? "General"}
                        </div>
                      </div>
                      <div className="absolute right-4 top-4 bg-black/40 px-2 py-1 rounded-full text-xs text-white">
                        {g.pictures?.length ?? 0} photos
                      </div>
                    </div>

                    <div className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="text-sm text-gray-600 dark:text-gray-300">
                          {g.description ?? ""}
                        </div>
                        <div className="text-xs text-gray-400">
                          {new Date(g.createdAt).toLocaleDateString()}
                        </div>
                      </div>

                      <div className="grid grid-cols-4 gap-2 mb-4">
                        {(g.pictures || []).slice(0, 4).map((p, pi) => (
                          <button
                            key={p.filename || p.url || pi}
                            onClick={() => openLightbox(gi, pi)}
                            className="h-16 rounded-lg overflow-hidden"
                          >
                            <img
                              src={p.url}
                              alt={p.filename || `img-${pi}`}
                              className="w-full h-full object-cover"
                              onError={(e) =>
                                (e.currentTarget.src =
                                  "/images/default-gallery.jpg")
                              }
                            />
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="text-xs text-gray-400">
                          {g.tags?.length ? g.tags.join(", ") : ""}
                        </div>
                        <div className="flex gap-2">
                          <span className="px-3 py-1 rounded-lg bg-gray-100 dark:bg-neutral-700 text-xs">
                            Open the gallery
                          </span>
                          <button
                            onClick={() => openLightbox(gi, 0)}
                            className="px-3 py-1 cursor-pointer rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 text-white text-xs flex items-center gap-2"
                          >
                            <Image className="w-3 h-3" /> View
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
                className="relative max-w-5xl w-full"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="text-white text-sm">
                    {selected.gallery?.title}
                  </div>
                  <button
                    onClick={closeLightbox}
                    className="p-2 rounded-full bg-white/10 text-white"
                  >
                    <X />
                  </button>
                </div>

                <div className="relative bg-neutral-900 rounded-2xl overflow-hidden">
                  <img
                    src={selected.image.url}
                    alt={selected.image.filename || "selected"}
                    className="w-full max-h-[75vh] object-contain mx-auto block"
                    onError={(e) =>
                      (e.currentTarget.src = "/images/default-gallery.jpg")
                    }
                  />

                  {/* left / right controls */}
                  <button
                    onClick={() => navigateLightbox(-1)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 text-white"
                  >
                    <ArrowLeft />
                  </button>
                  <button
                    onClick={() => navigateLightbox(1)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 text-white"
                  >
                    <ArrowRight />
                  </button>

                  {/* caption */}
                  <div className="p-4 text-left text-sm text-gray-200">
                    <div>{selected.image.filename ?? ""}</div>
                    <div className="text-xs text-gray-400">
                      {selected.gallery?.title} •{" "}
                      {selected.image.uploadedAt
                        ? new Date(selected.image.uploadedAt).toLocaleString()
                        : ""}
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <Footer />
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
                  className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-neutral-700"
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
                    placeholder="Search galleries..."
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
                  className="w-full px-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:from-purple-700 transition-all"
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

export default PhotoGallery;
