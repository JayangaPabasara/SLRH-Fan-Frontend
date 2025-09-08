import React, { useState, useRef, useEffect } from "react";
import { FiSearch, FiX, FiLoader, FiArrowRight } from "react-icons/fi";
import { searchAPI } from "../utils/api";

const SearchBar = ({ onSearchResults, onNavigate, className = "" }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const inputRef = useRef(null);
  const suggestionsTimer = useRef(null);
  const quickSearchTimer = useRef(null);

  // Focus input when opening overlay
  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current.focus(), 200);
    }
  }, [isOpen]);

  // Close with Escape or Enter
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") {
        toggleOpen(false);
      }
      if (e.key === "Enter" && document.activeElement === inputRef.current) {
        performSearch();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isOpen, searchQuery]);

  const toggleOpen = (force) => {
    const next = typeof force === "boolean" ? force : !isOpen;
    setIsOpen(next);
    if (!next) {
      setSearchQuery("");
      setSuggestions([]);
      setShowSuggestions(false);
      setIsLoading(false);
      clearTimers();
    }
  };

  const clearTimers = () => {
    if (suggestionsTimer.current) {
      clearTimeout(suggestionsTimer.current);
      suggestionsTimer.current = null;
    }
    if (quickSearchTimer.current) {
      clearTimeout(quickSearchTimer.current);
      quickSearchTimer.current = null;
    }
  };

  const handleSearchChange = async (value) => {
    setSearchQuery(value);
    clearTimers();

    if (!value || value.trim().length < 2) {
      setShowSuggestions(false);
      setSuggestions([]);
      return;
    }

    setShowSuggestions(true);

    // Debounced suggestions
    suggestionsTimer.current = setTimeout(async () => {
      try {
        const response = await searchAPI.getSearchSuggestions(value);
        if (response.success && Array.isArray(response.suggestions)) {
          setSuggestions(response.suggestions.slice(0, 8));
        }
      } catch (error) {
        console.error("Failed to get suggestions:", error);
        setSuggestions([]);
      }
    }, 250);

    // Quick preview
    quickSearchTimer.current = setTimeout(async () => {
      setIsLoading(true);
      try {
        const response = await searchAPI.universalSearch({
          q: value,
          type: "all",
          limit: 6,
        });

        if (response.success && onSearchResults) {
          const results = Object.values(response.results || {}).flat();
          onSearchResults(results, value, { preview: true });
        }
      } catch (error) {
        console.error("Preview search failed:", error);
      }
      setIsLoading(false);
      setShowSuggestions(false);
    }, 450);
  };

  const performSearch = async (overrideQuery = null) => {
    const q = ((overrideQuery ?? searchQuery) || "").trim();
    if (!q) return;

    setIsLoading(true);
    clearTimers();

    try {
      const response = await searchAPI.universalSearch({
        q: q,
        type: "all",
        limit: 12,
      });

      if (response.success && onSearchResults) {
        const results = Object.values(response.results || {}).flat();
        onSearchResults(results, q, { preview: false });
      }
    } catch (error) {
      console.error("Search failed:", error);
    }

    setIsLoading(false);
    toggleOpen(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") performSearch();
    if (e.key === "Escape") toggleOpen(false);
  };

  const handleQuickAction = async (searchTerm) => {
    setSearchQuery(searchTerm);
    await performSearch(searchTerm);
  };

  return (
    <div
      className={`min-h-screen bg-gradient-to-br from-yellow-300 via-yellow-400 to-yellow-500 flex items-center justify-center p-4 ${className}`}
    >
      <div className="relative w-full max-w-4xl">
        {/* Card */}
        <div
          className={`relative bg-gradient-to-br from-yellow-300 via-yellow-400 to-yellow-500 rounded-2xl shadow-2xl transition-all duration-500 ease-in-out ${
            isOpen ? "h-96" : "h-80"
          }`}
        >
          {/* Top Bar */}
          <div className="relative p-6 flex justify-between items-center">
            <div className="w-12 h-12 bg-gray-800 rounded-2xl flex items-center justify-center cursor-pointer hover:bg-gray-700 transition-colors">
              <div className="space-y-1.5">
                <div className="w-6 h-0.5 bg-white" />
                <div className="w-6 h-0.5 bg-white" />
                <div className="w-6 h-0.5 bg-white" />
              </div>
            </div>

            <div
              onClick={() => toggleOpen()}
              className="w-12 h-12 bg-gray-800 rounded-2xl flex items-center justify-center cursor-pointer hover:bg-gray-700 transition-all duration-300 hover:scale-105"
            >
              {!isOpen ? (
                <FiSearch className="w-6 h-6 text-white" />
              ) : (
                <FiX className="w-6 h-6 text-white" />
              )}
            </div>
          </div>

          {/* Main Placeholder */}
          {!isOpen && (
            <div className="flex flex-col items-center justify-center px-6 pb-12">
              <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 text-center">
                Click Search Button
              </h1>
              <p className="text-white/80 text-lg text-center max-w-md">
                Click the search icon in the top right corner to open the search
                interface
              </p>
            </div>
          )}
        </div>

        {/* Overlay */}
        <div
          className={`absolute inset-0 bg-gray-900 rounded-2xl transition-all duration-500 ease-in-out transform ${
            isOpen
              ? "opacity-100 scale-100 translate-y-0"
              : "opacity-0 scale-95 translate-y-4 pointer-events-none"
          }`}
        >
          <div className="relative p-6 flex justify-between items-center border-b border-white/10">
            <div className="w-12 h-12 bg-yellow-400 rounded-2xl flex items-center justify-center cursor-pointer hover:bg-yellow-500 transition-colors">
              <div className="space-y-1.5">
                <div className="w-6 h-0.5 bg-gray-800" />
                <div className="w-6 h-0.5 bg-gray-800" />
                <div className="w-6 h-0.5 bg-gray-800" />
              </div>
            </div>

            <div
              onClick={() => toggleOpen(false)}
              className="w-12 h-12 bg-yellow-400 rounded-2xl flex items-center justify-center cursor-pointer hover:bg-yellow-500 transition-colors duration-300 hover:scale-105"
            >
              <FiX className="w-6 h-6 text-gray-800" />
            </div>
          </div>

          <div className="flex flex-col px-6 py-6 h-[calc(100%-88px)]">
            <div className="flex flex-col items-center">
              <h2 className="text-2xl md:text-3xl font-bold text-white mb-6 text-center">
                Search Everything
              </h2>

              <div className="relative w-full max-w-md mb-6">
                <input
                  ref={inputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  onKeyDown={handleKeyPress}
                  placeholder="Type your search..."
                  className="w-full h-14 px-6 pr-14 bg-white rounded-full text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-4 focus:ring-yellow-400/30 transition-all duration-300 text-lg"
                />

                <button
                  onClick={() => performSearch()}
                  disabled={!searchQuery.trim() || isLoading}
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 w-10 h-10 bg-gray-800 hover:bg-gray-700 disabled:bg-gray-400 disabled:cursor-not-allowed rounded-full flex items-center justify-center transition-colors"
                >
                  {isLoading ? (
                    <FiLoader className="w-5 h-5 text-white animate-spin" />
                  ) : (
                    <FiSearch className="w-5 h-5 text-white" />
                  )}
                </button>
              </div>
            </div>

            {/* Suggestions */}
            <div className="flex-1 overflow-y-auto">
              {showSuggestions && suggestions.length > 0 && (
                <div className="w-full max-w-md mx-auto">
                  <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm">
                    <p className="text-white/70 text-sm text-center">
                      Press Enter to search for:{" "}
                      <span className="text-yellow-400 font-medium">
                        "{searchQuery}"
                      </span>
                    </p>
                  </div>
                </div>
              )}

              {!searchQuery && (
                <div className="w-full max-w-md mx-auto">
                  <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm">
                    <h3 className="text-white/70 text-sm font-medium mb-3 text-center">
                      Quick Search
                    </h3>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <button
                        onClick={() => handleQuickAction("latest races")}
                        className="px-3 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors text-left"
                        disabled={isLoading}
                      >
                        🏁 Latest Races
                      </button>
                      <button
                        onClick={() => handleQuickAction("race news")}
                        className="px-3 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors text-left"
                        disabled={isLoading}
                      >
                        📰 Race News
                      </button>
                      <button
                        onClick={() => handleQuickAction("race videos")}
                        className="px-3 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors text-left"
                        disabled={isLoading}
                      >
                        📹 Race Videos
                      </button>
                      <button
                        onClick={() => handleQuickAction("top players")}
                        className="px-3 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors text-left"
                        disabled={isLoading}
                      >
                        🏆 Top Players
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Instructions */}
      <div className="fixed bottom-6 left-6 bg-black/20 backdrop-blur-sm rounded-xl p-4 text-white max-w-xs">
        <h3 className="font-semibold mb-2">Instructions:</h3>
        <ul className="text-sm space-y-1">
          <li>• Click search icon to open</li>
          <li>• Press Escape to close</li>
          <li>• Press Enter to search</li>
          <li>• Click suggestions to navigate</li>
        </ul>
      </div>
    </div>
  );
};

export default SearchBar;
