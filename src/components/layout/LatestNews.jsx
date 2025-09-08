import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, useInView, useAnimation } from "framer-motion";
import { Newspaper, Calendar, User, ArrowRight } from "lucide-react";
import { newsAPI } from "../../utils/api";
import NewsModal from "../common/NewsModal";

const LatestNews = () => {
  const navigate = useNavigate();
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedNews, setSelectedNews] = useState(null);
  const [newsModalOpen, setNewsModalOpen] = useState(false);
  const [animationReady, setAnimationReady] = useState(false);

  // Animation controls 
  const containerRef = useRef(null);
  const isInView = useInView(containerRef, { 
    once: false, 
    margin: "-50px",
    amount: 0.1 
  });
  const controls = useAnimation();

  // Force animation start after data loads
  useEffect(() => {
    if (!loading && news.length > 0) {
      setAnimationReady(true);
      controls.start("visible");
    }
  }, [loading, news, controls]);

  // Backup animation trigger
  useEffect(() => {
    if (isInView && animationReady) {
      controls.start("visible");
    }
  }, [isInView, animationReady, controls]);

  // Emergency fallback
  useEffect(() => {
    const emergencyTimer = setTimeout(() => {
      if (!loading) {
        controls.start("visible");
      }
    }, 3000);

    return () => clearTimeout(emergencyTimer);
  }, [controls, loading]);

  useEffect(() => {
    const fetchLatestNews = async () => {
      try {
        setLoading(true);
        const response = await newsAPI.getLatestNews();
        console.log("getLatestNews response:", response);

        let payload = response;
        let entries = [];

        if (Array.isArray(payload)) {
          entries = payload;
        } else if (Array.isArray(payload?.entries)) {
          entries = payload.entries;
        } else if (Array.isArray(payload?.data)) {
          entries = payload.data;
        } else if (Array.isArray(payload?.entry)) {
          entries = payload.entry;
        } else if (payload?.entry) {
          entries = [payload.entry];
        } else if (
          payload?.message &&
          payload?.entry === undefined &&
          payload?.data === undefined
        ) {
          entries = [];
        } else {
          entries = [];
        }

        const latestThree = entries.slice(0, 3);
        setNews(latestThree);
      } catch (err) {
        console.error("Failed to fetch latest news:", err);
        setError("Failed to load latest news");
      } finally {
        setLoading(false);
      }
    };

    fetchLatestNews();
  }, []);

  const openNewsModal = (item) => {
    setSelectedNews(item);
    setNewsModalOpen(true);
  };

  const closeNewsModal = () => {
    setSelectedNews(null);
    setNewsModalOpen(false);
  };

  const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

  const truncateText = (text = "", maxLength = 120) =>
    typeof text === "string" && text.length > maxLength
      ? text.substring(0, maxLength) + "..."
      : text;

  const containerVariants = {
    hidden: { 
      opacity: 0,
      y: 20
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        ease: "easeOut",
        staggerChildren: 0.15,
        delayChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { 
      opacity: 0,
      y: 30,
      scale: 0.95
    },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.5,
        ease: "easeOut"
      }
    }
  };

  if (loading) {
    return (
      <motion.div
        className="p-4 sm:p-6 rounded-bl-3xl rounded-tr-3xl bg-neutral-800/60 backdrop-blur border border-white/30 shadow-md relative overflow-hidden mb-4"
        style={{ minHeight: "300px" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <div className="flex items-center justify-center h-full">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-8 h-8 border-2 border-[#00FFFC] border-t-transparent rounded-full"
          />
        </div>
      </motion.div>
    );
  }

  if (error || news.length === 0) {
    return (
      <motion.div
        className="p-4 sm:p-6 rounded-bl-3xl rounded-tr-3xl bg-neutral-800/60 backdrop-blur border border-white/30 shadow-md relative overflow-hidden mb-4"
        style={{ minHeight: "300px" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <div className="flex flex-col items-center justify-center h-full text-gray-400">
          <Newspaper className="w-12 h-12 mb-2" />
          <p>{error || "No news available"}</p>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="relative w-full mt-8">
      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 mt-5 opacity-100">
          <div className="flex items-center gap-2">
            <Newspaper className="w-5 h-5 text-purple-400" />
            <h3 className="text-2xl font-bebas text-white tracking-wider font-bold">
              Latest News
            </h3>
          </div>
          <motion.button
            onClick={() => navigate("/media/news-insights")}
            className="text-[#00FFFC] font-bebas text-sm hover:text-[#00FFFC]/80 transition-colors flex items-center gap-1"
            whileHover={{ x: 3 }}
            transition={{ duration: 0.2 }}
          >
            View All
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        </div>

        {/* Latest News Container */}
        <motion.div
          ref={containerRef}
          className="flex flex-col lg:flex-row gap-6 w-full"
          variants={containerVariants}
          initial="hidden"
          animate={controls}
          style={{ 
            minOpacity: 0.9 
          }}
        >
          {news.map((item, index) => (
            <motion.div
              key={item._id || index}
              variants={itemVariants}
              onClick={() => openNewsModal(item)}
              className="group cursor-pointer flex-1 basis-0"
              whileHover={{
                scale: 1.02,
                transition: { duration: 0.2 }
              }}
              whileTap={{
                scale: 0.98,
                transition: { duration: 0.1 }
              }}
              style={{ 
                minOpacity: 0.9 
              }}
            >
              <div className="relative flex flex-col h-full border border-white/30 rounded-lg overflow-hidden backdrop-blur-sm">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-cyan-500/5 pointer-events-none" />
                
                {/* Content */}
                <div className="relative z-10 flex flex-col h-full">
                  {/* News Banner */}
                  <div className="relative h-32 sm:h-40 mb-5 rounded-t-lg overflow-hidden">
                    <div
                      className="absolute inset-0 bg-cover bg-center"
                      style={{
                        backgroundImage: item.bannerImage
                          ? `url(${item.bannerImage})`
                          : "linear-gradient(135deg, rgba(147, 51, 234, 0.5), rgba(236, 72, 153, 0.5))",
                      }}
                    >
                      <div className="absolute inset-0 bg-black/30" />
                      
                      <div className="absolute bottom-0 left-0 right-0 p-4">
                        <h4 className="text-white font-bebas tracking-wider font-bold text-lg sm:text-xl mb-1 line-clamp-2 group-hover:text-[#00FFFC] transition-colors">
                          {item.title}
                        </h4>
                        <div className="flex items-center gap-4 text-sm sm:text-base text-gray-200">
                          <div className="flex font-montserrat items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {formatDate(item.createdAt)}
                          </div>
                          {item.type && (
                            <span
                              className={`px-2 py-1 rounded-full text-xs font-roboto font-medium ${
                                item.type === "News"
                                  ? "bg-blue-500/20 text-blue-300"
                                  : "bg-green-500/20 text-green-300"
                              }`}
                            >
                              {item.type}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* News Content */}
                  <div className="flex-1 p-3 min-w-0">
                    <p className="text-gray-400 text-sm sm:text-base leading-relaxed">
                      {truncateText(item.description || item.header || "")}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>

      <NewsModal
        newsItem={selectedNews}
        isOpen={newsModalOpen}
        onClose={closeNewsModal}
      />
    </div>
  );
};

export default LatestNews;