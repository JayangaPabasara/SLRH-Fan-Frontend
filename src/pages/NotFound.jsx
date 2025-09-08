import React from "react";
import { useNavigate } from "react-router-dom";
import NavBar from "../components/layout/NavBar";
import Footer from "../components/layout/Footer";
import { motion } from "framer-motion";
import { Home, AlertTriangle } from "lucide-react";

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-neutral-900 via-neutral-950 to-black text-white">
      {/* Navbar */}
      <NavBar />

      {/* Main Content */}
      <main className="flex-1 flex mt-18 items-center justify-center px-6 py-16">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="text-center max-w-xl bg-white/5 backdrop-blur-lg rounded-3xl p-10 shadow-2xl border border-white/10"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 120, damping: 12 }}
            className="mx-auto mb-6 w-20 h-20 flex items-center justify-center rounded-full bg-gradient-to-r from-red-500 to-orange-500 shadow-lg"
          >
            <AlertTriangle className="w-10 h-10 text-white" />
          </motion.div>

          {/* Title */}
          <h1 className="text-5xl font-extrabold tracking-tight mb-4">
            404 - Not Found
          </h1>

          {/* Message */}
          <p className="text-lg text-gray-300 mb-8 leading-relaxed">
            Oops! The page you’re looking for doesn’t exist.  
            It might have been removed, renamed, or is temporarily unavailable.
          </p>

          {/* Button */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate("/")}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 transition text-lg font-medium shadow-lg"
          >
            <Home className="w-5 h-5" />
            Back to Home
          </motion.button>
        </motion.div>
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default NotFound;
