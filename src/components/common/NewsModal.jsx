import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

const NewsModal = ({ newsItem, isOpen, onClose }) => {
  if (!newsItem) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-start justify-center p-4"
        >
          <div className="absolute inset-0 bg-black/70" onClick={onClose} />
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            className="relative bg-white dark:bg-neutral-800 rounded-2xl w-full max-w-4xl my-[10px] max-h-[calc(100vh-20px)] overflow-y-auto scrollbar-hide shadow-xl"
          >
            <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-neutral-700">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {newsItem.title}
                </h3>
                <div className="text-xs text-gray-500">
                  {newsItem.tags?.join(", ")}
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-neutral-700"
              >
                <X className="w-5 h-5 text-gray-600 dark:text-gray-200" />
              </button>
            </div>

            <div className="p-4">
              <img
                src={newsItem.bannerImage ?? "/images/default-news.jpg"}
                alt={newsItem.title}
                className="w-full h-56 object-cover rounded-xl mb-4"
                onError={(e) =>
                  (e.currentTarget.src = "/images/default-news.jpg")
                }
              />
              <div
                className="prose prose-invert max-w-none text-gray-200"
                dangerouslySetInnerHTML={{ __html: newsItem.description }}
              />
              <div className="mt-4 text-xs text-gray-400">
                {newsItem.author ? `${newsItem.author} • ` : ""}
                {new Date(newsItem.createdAt).toLocaleString()}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default NewsModal;
