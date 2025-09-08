import React from "react";
import { motion } from "framer-motion";
import { Calendar, MapPin } from "lucide-react";

const ResultCard = ({ race, index, onClick }) => {
  return (
    <motion.div
      onClick={() => onClick?.(race)}
      className="group relative overflow-hidden bg-gradient-to-br from-cyan-400 to-cyan-600 
                 transform hover:scale-105 transition-all duration-300 hover:shadow-2xl cursor-pointer 
                 p-6 flex flex-col justify-between min-h-[220px]"
      style={{
        clipPath: "polygon(0 0, 100% 0, 100% 85%, 85% 100%, 0 100%)",
      }}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
    >
      {/* Race Title */}
      <h3 className="text-2xl font-bold text-black mb-3 font-bebas">
        {race?.name || "Unnamed Race"}
      </h3>

      {/* Race Info */}
      <div className="space-y-2 font-montserrat text-black/65">
        <p className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-gray-600" />
          {race?.date ? new Date(race.date).toLocaleDateString() : "TBA"}
        </p>
        <p className="flex items-center gap-2">
          <MapPin className="w-5 h-5 text-gray-600" />
          {race?.trackName || "Unknown Track"}
        </p>
      </div>
    </motion.div>
  );
};

export default ResultCard;
