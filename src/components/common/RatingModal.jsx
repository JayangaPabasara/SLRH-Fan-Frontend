import React, { useState } from "react";
import { Star } from "lucide-react";

const RatingModal = ({
  isOpen,
  onClose,
  onSubmit,
  initialRating = 5,
  initialComment = "",
  title = "Rate",
  submitting = false,
}) => {
  const [rating, setRating] = useState(initialRating);
  const [comment, setComment] = useState(initialComment);

  const handleSubmit = () => {
    if (rating < 1 || rating > 5) {
      alert("Please select a valid rating (1-5 stars)");
      return;
    }
    onSubmit({ rating, comment });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        aria-hidden="true"
      />

      {/* Modal Card */}
      <div className="relative w-full max-w-md p-8 rounded-2xl bg-blue-500/30 backdrop-blur-md border border-white/10 shadow-2xl transform transition-all animate-scale-in">
        <h3 className="text-2xl font-bebas tracking-wider font-bold text-white mb-6">
          {title}
        </h3>

        {/* Star Rating */}
        <div className="mb-6 font-roboto">
          <p className="text-gray-400 mb-3">How would you rate this?</p>
          <div className="flex justify-center gap-2 mb-4">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                onClick={() => setRating(star)}
                type="button"
                aria-label={`${star} star`}
                className="transform hover:scale-110 transition-transform duration-200"
              >
                <Star
                  className={`w-8 h-8 ${
                    star <= rating
                      ? "fill-yellow-400 text-yellow-400"
                      : "text-white/40 hover:text-yellow-300"
                  }`}
                />
              </button>
            ))}
          </div>
          <p className="text-center text-sm text-gray-400">
            {rating} star{rating !== 1 ? "s" : ""}
          </p>
        </div>

        {/* Comment */}
        <div className="mb-6 font-roboto">
          <label className="block text-white font-semibold mb-2">
            Comment (optional)
          </label>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your thoughts..."
            className="w-full p-4 border text-white rounded-lg focus:ring-2 focus:ring-blue-500 transition-all duration-200 resize-none bg-white/10 placeholder-white/60 border-white/10"
            rows="4"
            maxLength={500}
          />
          <p className="text-xs text-gray-400 mt-1">
            {comment.length}/500 characters
          </p>
        </div>

        {/* Buttons */}
        <div className="flex gap-4">
          <button
            onClick={() => {
              setRating(initialRating);
              setComment(initialComment);
              onClose();
            }}
            disabled={submitting}
            className="flex-1 px-6 py-3 font-bebas tracking-wider border border-white/20 text-white/90 rounded-lg hover:bg-white/5 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>

          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="flex-1 px-6 py-3 font-bebas tracking-wider bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {submitting ? (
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

export default RatingModal;
