import React, { useEffect, useState, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Filter, FileText, Newspaper } from "lucide-react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import NavBar from "../../components/layout/NavBar";
import Footer from "../../components/layout/Footer";
import Header from "../../components/layout/Header";
import { newsAPI } from "../../utils/api";
import HeaderImage from "../../assets/images/NewsandblogHeader.jpg";
import NewsModal from "../../components/common/NewsModal";

const NewsAndInsights = () => {
  const [blogs, setBlogs] = useState([]);
  const [news, setNews] = useState([]);
  const [latest, setLatest] = useState([]);
  const [loading, setLoading] = useState(false);

  // Filters
  const [search, setSearch] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [showFilterModal, setShowFilterModal] = useState(false);

  const [selectedNews, setSelectedNews] = useState(null);
  const [newsModalOpen, setNewsModalOpen] = useState(false);

  const [subscriberEmail, setSubscriberEmail] = useState("");
  const [subscriberName, setSubscriberName] = useState("");

  const navigate = useNavigate();

  const fetchBlogs = useCallback(async () => {
    try {
      setLoading(true);
      const resp = await newsAPI.getPublicBlogs();
      const payload = resp?.blogs ?? resp?.data ?? resp ?? [];
      setBlogs(payload);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load blogs");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchNews = useCallback(async () => {
    try {
      const resp = await newsAPI.getPublicNews();
      const payload = resp?.news ?? resp?.data ?? resp ?? [];
      setNews(payload);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load news");
    }
  }, []);

  const fetchLatest = useCallback(async () => {
    try {
      const resp = await newsAPI.getLatestNews();
      const payload = resp?.entries ?? resp?.data ?? resp ?? [];
      setLatest(payload);
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    try {
      const slrh = localStorage.getItem("slrhUser");
      if (slrh) {
        const parsed = JSON.parse(slrh);
        setSubscriberEmail(parsed.email || "");
        setSubscriberName(parsed.fullName || "");
      }
    } catch (e) {
    }

    fetchBlogs();
    fetchNews();
    fetchLatest();
  }, [fetchBlogs, fetchNews, fetchLatest]);

  const openNewsModal = (item) => {
    setSelectedNews(item);
    setNewsModalOpen(true);
  };

  const closeNewsModal = () => {
    setSelectedNews(null);
    setNewsModalOpen(false);
  };

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!subscriberEmail) return toast.error("Please enter your email");
    try {
      const resp = await newsAPI.subscribePublic({
        email: subscriberEmail,
        name: subscriberName,
      });
      toast.success(resp?.message ?? "Subscribed");
    } catch (err) {
      console.error(err);
      toast.error("Failed to subscribe");
    }
  };

  // Apply filters
  const filteredBlogs = useMemo(() => {
    return blogs.filter((b) => {
      const matchesSearch =
        b.title.toLowerCase().includes(search.toLowerCase()) ||
        b.tags?.some((t) => t.toLowerCase().includes(search.toLowerCase()));

      const matchesDate = selectedDate
        ? new Date(b.createdAt).toISOString().slice(0, 10) === selectedDate
        : true;

      return matchesSearch && matchesDate;
    });
  }, [blogs, search, selectedDate]);

  return (
    <>
      <NavBar />
      <div className="min-h-screen bg-neutral-900 mt-18 pb-12">
        <Header
          backgroundImage={HeaderImage}
          title="Stay Updated with the Pulse of Sri Lankan Racing"
          subtitle="Explore exclusive insights, race coverage, interviews, and more from the heart of Sri Lanka’s motorsport scene."
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
          {/* Blogs */}
          <section className="mt-10">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center">
                <FileText className="w-6 h-6 text-blue-500 inline-block mr-2" />
                <h2 className="text-2xl font-bebas text-white">Blogs</h2>
              </div>

              <p className="text-sm text-gray-400">
                {filteredBlogs.length} blogs
              </p>
            </div>

            {/* Filters - Mobile */}
            <div className="md:hidden mb-6">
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
                    placeholder="Search blogs (title or tags)..."
                    className="w-full rounded-2xl border border-gray-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 px-4 py-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                  />
                </div>
              </div>
            </div>

            {/* Filters - Desktop */}
            <div className="hidden md:block bg-white dark:bg-neutral-800 rounded-3xl p-6 shadow-xl border border-gray-200 dark:border-neutral-700 mb-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Search */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Search
                  </label>
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search blogs (title or tags)..."
                    className="w-full rounded-xl border border-gray-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 px-4 py-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                  />
                </div>

                {/* Date */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Date
                  </label>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-full rounded-xl border border-gray-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 px-4 py-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                  />
                </div>

                {/* Reset */}
                <div className="flex items-end">
                  <button
                    onClick={() => {
                      setSearch("");
                      setSelectedDate("");
                    }}
                    className="w-full px-6 py-3 rounded-xl bg-gray-100 dark:bg-neutral-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-neutral-600 font-medium transition-all"
                  >
                    Reset
                  </button>
                </div>
              </div>
            </div>

            {/* Blog Grid */}
            {loading ? (
              <div className="flex items-center justify-center py-10">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-purple-600" />
              </div>
            ) : filteredBlogs.length === 0 ? (
              <div className="text-center text-gray-400 py-10">
                No blogs found with selected filters.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredBlogs.map((b) => (
                  <motion.div
                    key={b._id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileHover={{ y: -6 }}
                    className="bg-blue-500/20 rounded-2xl overflow-hidden shadow-lg border border-gray-100 dark:border-neutral-700 cursor-pointer"
                    onClick={() =>
                      navigate(`/media/news-insights/blog/${b._id}`)
                    }
                  >
                    <div className="relative h-44 overflow-hidden">
                      <img
                        src={b.bannerImage ?? "/images/default-blog.jpg"}
                        alt={b.title}
                        className="w-full h-full object-cover"
                        onError={(e) =>
                          (e.currentTarget.src = "/images/default-blog.jpg")
                        }
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent" />
                      <div className="absolute left-4 bottom-4 text-[#00FFFC]">
                        <div className="font-bold text-lg">{b.title}</div>
                      </div>
                    </div>

                    <div className="p-4">
                      <div className="text-xs mb-2 text-gray-200">
                        Author: {b.author ?? "Staff"}
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-3">
                        {b.header}
                      </p>
                      <div className="mt-3 flex items-center justify-between">
                        <div className="text-xs text-gray-400">
                          {new Date(b.createdAt).toLocaleDateString()}
                        </div>
                        <div className="text-xs text-gray-400">
                          {b.tags?.length ? b.tags.join(", ") : ""}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </section>

          {/* Mobile Filter Modal */}
          <AnimatePresence>
            {showFilterModal && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
              >
                <div
                  className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                  onClick={() => setShowFilterModal(false)}
                />
                <motion.div
                  initial={{ y: "100%", scale: 0.95 }}
                  animate={{ y: 0, scale: 1 }}
                  exit={{ y: "100%", scale: 0.95 }}
                  className="relative bg-white dark:bg-neutral-800 w-full max-w-md rounded-2xl sm:rounded-3xl shadow-2xl border border-gray-200 dark:border-neutral-700"
                >
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-xl font-bold font-bebas tracking-wider text-gray-900 dark:text-white">
                        Filter Blogs
                      </h3>
                      <button
                        onClick={() => setShowFilterModal(false)}
                        className="p-2 rounded-full bg-gray-100 dark:bg-neutral-700 hover:bg-gray-200 dark:hover:bg-neutral-600 transition-colors"
                      >
                        <X className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                      </button>
                    </div>

                    <div className="space-y-4">
                      {/* Search */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Search
                        </label>
                        <input
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                          placeholder="Search blogs (title or tags)..."
                          className="w-full rounded-xl border border-gray-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 px-4 py-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>

                      {/* Date */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Date
                        </label>
                        <input
                          type="date"
                          value={selectedDate}
                          onChange={(e) => setSelectedDate(e.target.value)}
                          className="w-full rounded-xl border border-gray-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 px-4 py-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                    </div>

                    <div className="mt-6 flex gap-3">
                      <button
                        onClick={() => {
                          setSearch("");
                          setSelectedDate("");
                          setShowFilterModal(false);
                        }}
                        className="flex-1 px-4 py-3 rounded-xl border border-gray-300 dark:border-neutral-600 text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-50 dark:hover:bg-neutral-700 transition-colors"
                      >
                        Reset
                      </button>
                      <button
                        onClick={() => setShowFilterModal(false)}
                        className="flex-1 px-4 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-medium hover:from-blue-700 hover:to-purple-700 transition-all duration-200"
                      >
                        Apply
                      </button>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* News */}
          <section className="mt-12">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center">
                <Newspaper className="w-6 h-6 text-purple-500 inline-block mr-2" />
                <h2 className="text-2xl font-bebas text-white">News</h2>
              </div>

              <p className="text-sm text-gray-400">{news.length} news</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {news.map((n) => (
                <motion.div
                  key={n._id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -6 }}
                  className="bg-purple-500/20 rounded-2xl overflow-hidden shadow-lg border border-gray-100 dark:border-neutral-700"
                >
                  <div className="relative h-36 overflow-hidden">
                    <img
                      src={n.bannerImage ?? "/images/default-news.jpg"}
                      alt={n.title}
                      className="w-full h-full object-cover"
                      onError={(e) =>
                        (e.currentTarget.src = "/images/default-news.jpg")
                      }
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent" />
                    <div className="absolute left-4 bottom-3 text-white">
                      <div className="font-semibold text-[#00FFFC]">
                        {n.title}
                      </div>
                    </div>
                  </div>

                  <div className="p-3">
                    <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-3">
                      {n.header}
                    </p>
                    <div className="mt-3 flex items-center justify-between">
                      <div className="text-xs text-gray-400">
                        {new Date(n.createdAt).toLocaleDateString()}
                      </div>
                      <button
                        onClick={() => openNewsModal(n)}
                        className="px-3 py-1 rounded-lg bg-gradient-to-r from-purple-600 to-[#00FFFC] text-white text-xs"
                      >
                        Read
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </section>

          {/* Subscriber */}
          <section className="mt-12 bg-blue-500/20 rounded-tl-3xl rounded-br-3xl p-6 shadow-xl border border-gray-200 dark:border-neutral-700">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
              <div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                  Get news alerts
                </h3>
                <p className="text-gray-500">
                  Subscribe to receive the latest news updates via email.
                </p>
              </div>

              <form
                className="md:col-span-2 flex gap-3"
                onSubmit={handleSubscribe}
              >
                <input
                  value={subscriberEmail}
                  onChange={(e) => setSubscriberEmail(e.target.value)}
                  placeholder="Your email"
                  className="flex-1 rounded-xl border border-gray-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 px-4 py-3 text-gray-900 dark:text-white"
                />
                <button className="px-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white">
                  Subscribe
                </button>
              </form>
            </div>
          </section>
        </div>
      </div>

      <Footer />

      {/* News Modal */}
      <NewsModal
        newsItem={selectedNews}
        isOpen={newsModalOpen}
        onClose={closeNewsModal}
      />
    </>
  );
};

export default NewsAndInsights;
