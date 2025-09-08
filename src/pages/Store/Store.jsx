import React from "react";
import NavBar from "../../components/layout/NavBar";
import Footer from "../../components/layout/Footer";
import { useNavigate } from "react-router-dom";


const Store = () => {
  const navigate = useNavigate();

  return (
    <>
      <NavBar />
      <div className="flex flex-col items-center bg-neutral-900 justify-center min-h-[70vh] px-4 text-center animate-fadeIn">
        <h1 className="text-4xl md:text-6xl font-bold mb-4 text-gray-900 dark:text-white">
          Store
        </h1>
        <p className="text-lg md:text-2xl mb-8 text-gray-600 dark:text-gray-300">
          Our store is launching soon. Get ready for exclusive goodies!
        </p>
        <button
          onClick={() => navigate("/")}
          className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-500 cursor-pointer text-white rounded-lg shadow-lg transition-all duration-300 transform hover:scale-105"
        >
          Back to Home
        </button>
      </div>
      <Footer />
    </>
  );
};

export default Store;
