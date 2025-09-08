import React, { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  User,
  Send,
  Eye,
  Calendar,
  Tag,
  MessageCircle,
  ArrowRight,
} from "lucide-react";
import { toast } from "react-toastify";
import NavBar from "../../components/layout/NavBar";
import Footer from "../../components/layout/Footer";
import Header from "../../components/layout/Header";
import { newsAPI } from "../../utils/api";

const BlogPost = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [entry, setEntry] = useState(null);
  const [loading, setLoading] = useState(false);

  const [commentText, setCommentText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [related, setRelated] = useState([]);
  const [relatedLoading, setRelatedLoading] = useState(false);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.1,
      },
    },
  };

  const cardVariants = {
    hidden: {
      opacity: 0,
      y: 30,
      scale: 0.95,
    },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 15,
        duration: 0.6,
      },
    },
  };

  const commentVariants = {
    hidden: {
      opacity: 0,
      x: -20,
      scale: 0.95,
    },
    visible: (index) => ({
      opacity: 1,
      x: 0,
      scale: 1,
      transition: {
        delay: index * 0.1,
        type: "spring",
        stiffness: 120,
        damping: 20,
      },
    }),
  };

  const relatedCardVariants = {
    hidden: {
      opacity: 0,
      scale: 0.8,
      y: 20,
    },
    visible: (index) => ({
      opacity: 1,
      scale: 1,
      y: 0,
      transition: {
        delay: index * 0.1,
        type: "spring",
        stiffness: 150,
        damping: 25,
      },
    }),
    hover: {
      scale: 1.05,
      y: -5,
      transition: {
        type: "spring",
        stiffness: 400,
        damping: 25,
      },
    },
  };

  const buttonVariants = {
    rest: { scale: 1 },
    hover: {
      scale: 1.02,
      boxShadow: "0 10px 25px rgba(147, 51, 234, 0.3)",
      transition: {
        type: "spring",
        stiffness: 400,
        damping: 25,
      },
    },
    tap: { scale: 0.98 },
  };

  const fetchEntry = useCallback(async () => {
    try {
      setLoading(true);
      const resp = await newsAPI.getNewsById(id);
      const e = resp?.entry ?? resp?.data ?? resp;
      setEntry(e);
      return e;
    } catch (err) {
      console.error("Failed to fetch entry:", err);
      toast.error("Failed to load blog post.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  const fetchRelated = useCallback(async (currentEntry) => {
    try {
      setRelatedLoading(true);
      const resp = await newsAPI.getPublicBlogs();
      const blogs = resp?.blogs ?? resp?.data ?? resp ?? [];
      if (!currentEntry || !currentEntry.tags?.length) {
        setRelated([]);
        return;
      }

      const tagsSet = new Set(currentEntry.tags.map((t) => t.toLowerCase()));
      const relatedList = blogs
        .filter((b) => b._id !== currentEntry._id)
        .filter((b) => {
          if (!b.tags || b.tags.length === 0) return false;
          return b.tags.some((t) => tagsSet.has(String(t).toLowerCase()));
        })
        .slice(0, 6);
      setRelated(relatedList);
    } catch (err) {
      console.error("Failed to fetch related blogs:", err);
    } finally {
      setRelatedLoading(false);
    }
  }, []);

  useEffect(() => {
    (async () => {
      const e = await fetchEntry();
      if (e) fetchRelated(e);
    })();
  }, [fetchEntry, fetchRelated]);

  const getAvatarForComment = (c) => {
    const u = c?.userId;
    if (!u) return null;
    if (typeof u === "object") {
      if (u.profilePicture) return u.profilePicture;
      return null;
    }
    return null;
  };

  const getUserDisplayName = (c) => {
    const u = c?.userId;
    if (!u) return "Fan";
    if (typeof u === "object") return u.fullName || u.email || "Fan";
    return "Fan";
  };

  const handleSubmitComment = async (e) => {
    e.preventDefault();
    if (!commentText || !commentText.trim())
      return toast.error("Please write a comment.");
    setSubmitting(true);
    try {
      let payload = { comment: commentText.trim() };
      try {
        const slrhRaw = localStorage.getItem("slrhUser");
        if (slrhRaw) {
          const parsed = JSON.parse(slrhRaw);
          if (parsed.userId) payload.userId = parsed.userId;
        }
        if (!payload.userId) {
          const fanRaw = localStorage.getItem("fanUser");
          if (fanRaw) {
            const parsedFan = JSON.parse(fanRaw);
            if (parsedFan.userId) payload.userId = parsedFan.userId;
          }
        }
      } catch (err) {}

      const resp = await newsAPI.addComment(id, payload);
      const newEntry = resp?.entry ?? resp?.data ?? resp;
      if (newEntry) {
        setEntry(newEntry);
        setCommentText("");
        toast.success("Comment submitted");
      }
    } catch (err) {
      console.error("submit comment failed:", err);
      toast.error(err?.response?.data?.message ?? "Failed to submit comment");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !entry) {
    return (
      <>
        <NavBar />
        <div className="min-h-screen bg-neutral-900 mt-18 pb-12 flex justify-center items-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="rounded-full h-16 w-16 border-4 border-purple-500/30 border-t-purple-500"
          />
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <NavBar />
      <div className="min-h-screen bg-neutral-900 mt-18 pb-12">
        <Header
          backgroundImage={entry.bannerImage ?? "/images/default-blog.jpg"}
          title={entry.title}
          subtitle={`${entry.author ? `${entry.author} • ` : ""}${new Date(
            entry.createdAt
          ).toLocaleDateString()}`}
        />

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="px-[10px] mt-6"
        >
          {/* Blog content */}
          <motion.article
            variants={cardVariants}
            className="w-full bg-gradient-to-br from-neutral-800 to-neutral-850 rounded-3xl overflow-hidden shadow-2xl border border-neutral-700/50 backdrop-blur-sm"
          >
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-600/5 to-pink-600/5 pointer-events-none" />

              <div className="relative p-8">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="mb-6"
                >
                  <h1 className="text-3xl md:text-4xl font-bebas text-white mb-4 leading-tight">
                    {entry.title}
                  </h1>

                  <div className="flex flex-wrap items-center gap-4 text-sm text-neutral-400">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4" />
                      <span>{entry.author || "Anonymous"}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      <span>
                        {new Date(entry.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    {entry.tags && entry.tags.length > 0 && (
                      <div className="flex items-center gap-2">
                        <Tag className="w-4 h-4" />
                        <div className="flex gap-2">
                          {entry.tags.slice(0, 3).map((tag, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-1 bg-purple-600/20 text-purple-300 rounded-full text-xs"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="prose prose-invert prose-lg max-w-none text-neutral-200"
                  dangerouslySetInnerHTML={{ __html: entry.description }}
                />
              </div>
            </div>
          </motion.article>

          {/* Comments section */}
          <motion.section variants={cardVariants} className="mt-8">
            <div className="bg-gradient-to-br from-neutral-800 to-neutral-850 rounded-3xl p-8 shadow-2xl border border-neutral-700/50">
              <div className="flex items-center gap-3 mb-6">
                <MessageCircle className="w-6 h-6 text-purple-400" />
                <h3 className="text-xl font-semibold text-white">
                  Fan Comments
                </h3>
                <span className="px-3 py-1 bg-purple-600/20 text-purple-300 rounded-full text-sm">
                  {entry.comments?.length || 0}
                </span>
              </div>

              <motion.form
                onSubmit={handleSubmitComment}
                className="mb-8"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <div className="relative">
                  <textarea
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    rows={4}
                    placeholder="Share your thoughts..."
                    className="w-full rounded-2xl border border-neutral-600 bg-neutral-700/50 backdrop-blur-sm px-6 py-4 text-white placeholder-neutral-400 resize-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                  />
                </div>
                <div className="mt-4 flex justify-end">
                  <motion.button
                    type="submit"
                    disabled={submitting}
                    variants={buttonVariants}
                    initial="rest"
                    whileHover="hover"
                    whileTap="tap"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-medium shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Send className="w-4 h-4" />
                    {submitting ? "Posting..." : "Post Comment"}
                  </motion.button>
                </div>
              </motion.form>

              <AnimatePresence>
                <div className="space-y-6">
                  {(!entry.comments || entry.comments.length === 0) && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-center py-8 text-neutral-400"
                    >
                      <MessageCircle className="w-12 h-12 mx-auto mb-3 text-neutral-500" />
                      <p>
                        No comments yet — be the first to share your thoughts!
                      </p>
                    </motion.div>
                  )}

                  {(entry.comments || []).map((c, index) => {
                    const avatar = getAvatarForComment(c);
                    const name = getUserDisplayName(c);
                    return (
                      <motion.div
                        key={c._id}
                        variants={commentVariants}
                        custom={index}
                        initial="hidden"
                        animate="visible"
                        className="flex gap-4 items-start p-4 bg-neutral-700/30 rounded-2xl border border-neutral-600/30 hover:bg-neutral-700/40 transition-colors duration-300"
                      >
                        <motion.div
                          whileHover={{ scale: 1.1 }}
                          className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-600/20 to-pink-600/20 overflow-hidden flex-shrink-0 flex items-center justify-center border border-neutral-600"
                        >
                          {avatar ? (
                            <img
                              src={avatar}
                              alt={name}
                              className="w-full h-full object-cover"
                              onError={(e) =>
                                (e.currentTarget.src =
                                  "/images/user-placeholder.png")
                              }
                            />
                          ) : (
                            <User className="w-6 h-6 text-purple-300" />
                          )}
                        </motion.div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <div className="font-medium text-white">{name}</div>
                            <div className="text-xs text-neutral-400">
                              {new Date(
                                c.timestamp ||
                                  c.createdAt ||
                                  c.date ||
                                  Date.now()
                              ).toLocaleString()}
                            </div>
                          </div>
                          <div className="text-neutral-200 leading-relaxed">
                            {c.comment}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </AnimatePresence>
            </div>
          </motion.section>

          {/* Related blogs */}
          <motion.section
            variants={cardVariants}
            className="mt-8 bg-gradient-to-br from-neutral-800 to-neutral-850 rounded-3xl p-8 shadow-2xl border border-neutral-700/50"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <Eye className="w-6 h-6 text-purple-400" />
                <h4 className="text-xl font-semibold text-white">
                  Related Articles
                </h4>
              </div>
              <span className="px-3 py-1 bg-purple-600/20 text-purple-300 rounded-full text-sm">
                {related.length}
              </span>
            </div>

            {relatedLoading ? (
              <div className="flex items-center justify-center py-12">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="rounded-full h-10 w-10 border-4 border-purple-500/30 border-t-purple-500"
                />
              </div>
            ) : related.length === 0 ? (
              <div className="text-center py-8 text-neutral-400">
                <Eye className="w-12 h-12 mx-auto mb-3 text-neutral-500" />
                <p>No related articles found</p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {related.map((r, index) => (
                  <motion.button
                    key={r._id}
                    variants={relatedCardVariants}
                    custom={index}
                    initial="hidden"
                    animate="visible"
                    whileHover="hover"
                    onClick={() =>
                      navigate(`/media/news-insights/blog/${r._id}`)
                    }
                    className="group bg-gradient-to-br from-neutral-700 to-neutral-750 rounded-2xl overflow-hidden shadow-lg border border-neutral-600/50 hover:border-purple-500/50 transition-all duration-300 text-left"
                  >
                    <div className="relative overflow-hidden">
                      <img
                        src={r.bannerImage ?? "/images/default-blog.jpg"}
                        alt={r.title}
                        className="w-full h-40 object-cover group-hover:scale-110 transition-transform duration-300"
                        onError={(e) =>
                          (e.currentTarget.src = "/images/default-blog.jpg")
                        }
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    </div>
                    <div className="p-5">
                      <h5 className="font-semibold text-white mb-2 line-clamp-2 group-hover:text-purple-300 transition-colors">
                        {r.title}
                      </h5>
                      <div className="flex items-center justify-between text-xs text-neutral-400">
                        <span>
                          {new Date(r.createdAt).toLocaleDateString()}
                        </span>
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </motion.button>
                ))}
              </div>
            )}
          </motion.section>
        </motion.div>
      </div>
      <Footer />
    </>
  );
};

export default BlogPost;
