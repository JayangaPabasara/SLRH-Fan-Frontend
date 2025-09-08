import React, { useState, useEffect, useRef } from "react";
import {
  FiSearch,
  FiX,
  FiLoader,
  FiTag,
  FiClock,
  FiArrowRight,
  FiChevronUp,
  FiChevronDown,
} from "react-icons/fi";
import { searchAPI } from "../../utils/api";

const SearchOverlay = ({ isOpen, onClose, onSearch, onNavigate }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState({});
  const [suggestions, setSuggestions] = useState([]);
  const [popularTags, setPopularTags] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeFilter, setActiveFilter] = useState("all");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [recentSearches, setRecentSearches] = useState([]);

  // Scroll indicator states
  const [showTopArrow, setShowTopArrow] = useState(false);
  const [showBottomArrow, setShowBottomArrow] = useState(false);

  const inputRef = useRef(null);
  const scrollContainerRef = useRef(null);
  const searchTimeoutRef = useRef(null);

  // Focus input when overlay opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current.focus(), 250);
    }
  }, [isOpen]);

  // Escape key + body overflow handling
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape") onClose();
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose]);

  // Load popular tags and recent searches on mount
  useEffect(() => {
    if (isOpen) {
      loadPopularTags();
      loadRecentSearches();
    }
  }, [isOpen]);

  const loadPopularTags = async () => {
    try {
      const response = await searchAPI.getPopularTags({ limit: 12 });
      if (response.success && Array.isArray(response.tags)) {
        setPopularTags(
          response.tags.map((tag) => (typeof tag === "string" ? tag : tag.tag))
        );
      }
    } catch (error) {
      console.error("Failed to load popular tags:", error);
      setPopularTags([
        "formula1",
        "motogp",
        "nascar",
        "f1",
        "racing",
        "championship",
      ]);
    }
  };

  const loadRecentSearches = () => {
    try {
      const stored = localStorage.getItem("recentSearches");
      if (stored) {
        const searches = JSON.parse(stored);
        if (Array.isArray(searches)) {
          setRecentSearches(searches.slice(0, 10));
        }
      }
    } catch (error) {
      console.error("Failed to load recent searches:", error);
    }
  };

  const saveRecentSearch = (query) => {
    if (!query || query.trim().length < 2) return;

    try {
      const current = recentSearches.filter((s) => s !== query);
      const updated = [query, ...current].slice(0, 10);
      setRecentSearches(updated);
      localStorage.setItem("recentSearches", JSON.stringify(updated));
    } catch (error) {
      console.error("Failed to save recent search:", error);
    }
  };

  // Scroll indicator handler
  const handleScroll = () => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const { scrollTop, scrollHeight, clientHeight } = container;
    setShowTopArrow(scrollTop > 10);
    setShowBottomArrow(scrollTop + clientHeight < scrollHeight - 10);
  };

  // Reset scroll when content changes
  useEffect(() => {
    const c = scrollContainerRef.current;
    if (!c) return;
    setTimeout(() => {
      c.scrollTop = 0;
      handleScroll();
    }, 20);
  }, [searchResults, suggestions, showSuggestions]);

  // Handle input change with debounced suggestions
  const handleSearchChange = async (value) => {
    setSearchQuery(value);

    // Clear existing timeout
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    if (value.trim().length >= 2) {
      setShowSuggestions(true);

      // Debounce suggestions API call
      searchTimeoutRef.current = setTimeout(async () => {
        try {
          const response = await searchAPI.getSearchSuggestions(value);
          if (response.success && Array.isArray(response.suggestions)) {
            setSuggestions(response.suggestions);
          }
        } catch (error) {
          console.error("Failed to get suggestions:", error);
          setSuggestions([]);
        }
      }, 300);
    } else {
      setShowSuggestions(false);
      setSuggestions([]);
      setSearchResults({});
      setIsLoading(false);
    }
  };

  // Full search
  const performSearch = async (query = searchQuery) => {
    const searchTerm = query?.trim();
    if (!searchTerm) return;

    setIsLoading(true);

    try {
      const response = await searchAPI.universalSearch({
        q: searchTerm,
        type: activeFilter,
        limit: 8,
      });

      if (response.success) {
        if (activeFilter === "all") {
          setSearchResults(response.results || {});
        } else {
          // For specific type, wrap in object
          setSearchResults({ [activeFilter]: response.results || [] });
        }
        setShowSuggestions(false);
        saveRecentSearch(searchTerm);

        if (onSearch) {
          onSearch(searchTerm);
        }
      }
    } catch (error) {
      console.error("Search failed:", error);
      setSearchResults({});
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    if (!suggestion) return;
    setSearchQuery(suggestion.text);
    performSearch(suggestion.text);
  };

  const handleTagClick = (tag) => {
    setSearchQuery(tag);
    performSearch(tag);
  };

  const handleResultClick = (result) => {
    if (onNavigate && result) {
      onNavigate(result.type, result._id || result.id);
      onClose();
    }
  };

  const filterOptions = [
    { key: "all", label: "All" },
    { key: "races", label: "Races" },
    { key: "news", label: "News" },
    { key: "blogs", label: "Blogs" },
    { key: "videos", label: "Videos" },
    { key: "photos", label: "Photos" },
    { key: "players", label: "Players" },
    { key: "teams", label: "Teams" },
  ];

  const getResultIcon = (type) => {
    const icons = {
      race: "🏁",
      news: "📰",
      blog: "📝",
      video: "📹",
      photo: "📸",
      live: "📺",
      player: "👤",
      team: "👥",
    };
    return icons[type] || "📄";
  };

  // Flatten results for display
  const renderSearchResults = () => {
    if (!searchResults || Object.keys(searchResults).length === 0) return null;

    const allResults = Object.values(searchResults).flat();
    if (!allResults.length) {
      return (
        <div className="mt-8 p-8 text-center">
          <div className="text-white/60 text-lg mb-2">No results found</div>
          <p className="text-white/40 text-sm">
            Try adjusting your search terms or filters
          </p>
        </div>
      );
    }

    return (
      <div className="mt-8 space-y-3">
        {allResults.map((result, index) => (
          <div
            key={`${result.type}-${result._id || result.id || index}`}
            onClick={() => handleResultClick(result)}
            className="bg-white/10 hover:bg-white/20 rounded-xl p-4 cursor-pointer transition-all duration-200 backdrop-blur-sm border border-white/5 hover:border-white/20 group"
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-[#00FFFC]/20 rounded-lg flex items-center justify-center text-lg shrink-0">
                {getResultIcon(result.type)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="text-white font-medium line-clamp-1 group-hover:text-[#00FFFC] transition-colors">
                    {result.searchTitle ||
                      result.title ||
                      result.name ||
                      "Untitled"}
                  </h3>
                  <span className="px-2 py-1 bg-white/10 rounded text-xs text-white/70 capitalize">
                    {result.type || "mixed"}
                  </span>
                </div>
                {result.searchDescription && (
                  <p className="text-white/60 text-sm line-clamp-2">
                    {result.searchDescription}
                  </p>
                )}
              </div>
              <FiArrowRight className="text-white/40 group-hover:text-[#00FFFC] transition-colors shrink-0" />
            </div>
          </div>
        ))}
      </div>
    );
  };

  const scrollToTop = () =>
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });

  const scrollToBottom = () =>
    scrollContainerRef.current?.scrollTo({
      top: scrollContainerRef.current.scrollHeight,
      behavior: "smooth",
    });

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div
      className={`fixed inset-0 bg-black/50 backdrop-blur-sm transition-all duration-500 ease-in-out z-[100] ${
        isOpen ? "opacity-100 visible" : "opacity-0 invisible"
      }`}
      onClick={handleBackdropClick}
    >
      <div
        className={`absolute inset-4 md:inset-8 bg-gradient-to-br from-neutral-800 to-neutral-900 rounded-2xl shadow-2xl transition-all duration-500 ease-in-out transform ${
          isOpen
            ? "opacity-100 scale-100 translate-y-0"
            : "opacity-0 scale-95 translate-y-8"
        }`}
      >
        <div className="relative p-6 flex justify-between items-center border-b border-white/10">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-[#00FFFC] rounded-lg flex items-center justify-center">
              <FiSearch className="text-black text-lg" />
            </div>
            <h2 className="text-white text-xl font-semibold">Search</h2>
          </div>

          <button
            onClick={onClose}
            className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-lg flex items-center justify-center transition-colors group"
          >
            <FiX className="text-white text-lg group-hover:scale-110 transition-transform" />
          </button>
        </div>

        <div className="flex flex-col px-6 py-6 h-[calc(100%-88px)] overflow-hidden">
          <div className="w-full max-w-2xl mx-auto flex flex-col h-full">
            <div className="relative w-full mb-6 flex-shrink-0">
              <input
                ref={inputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") performSearch();
                  if (e.key === "Escape") onClose();
                }}
                placeholder="Search for races, news, videos, players..."
                className="w-full h-14 px-6 pr-20 bg-white rounded-2xl text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-4 focus:ring-[#00FFFC]/30 transition-all duration-300 text-lg shadow-lg"
              />

              <button
                onClick={() => performSearch()}
                disabled={!searchQuery.trim() || isLoading}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 w-10 h-10 bg-[#00FFFC] hover:bg-[#00E8E0] disabled:bg-gray-300 disabled:cursor-not-allowed rounded-xl flex items-center justify-center transition-all duration-300 hover:scale-105 disabled:hover:scale-100"
              >
                {isLoading ? (
                  <FiLoader className="text-black text-lg animate-spin" />
                ) : (
                  <FiSearch className="text-black text-lg" />
                )}
              </button>
            </div>

            <div className="flex gap-2 mb-6 overflow-x-auto pb-2 flex-shrink-0 scrollbar-hide">
              {filterOptions.map((filter) => (
                <button
                  key={filter.key}
                  onClick={() => {
                    setActiveFilter(filter.key);
                    if (searchQuery.trim()) performSearch(searchQuery);
                  }}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap ${
                    activeFilter === filter.key
                      ? "bg-[#00FFFC] text-black"
                      : "bg-white/10 text-white hover:bg-white/20"
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>

            <div className="flex-1 relative overflow-hidden">
              {showTopArrow && (
                <div className="absolute top-0 left-1/2 transform -translate-x-1/2 z-10 animate-bounce">
                  <button
                    onClick={scrollToTop}
                    className="w-10 h-10 bg-[#00FFFC]/20 hover:bg-[#00FFFC]/40 rounded-full flex items-center justify-center backdrop-blur-sm border border-[#00FFFC]/30 transition-all duration-300 hover:scale-110"
                  >
                    <FiChevronUp className="text-[#00FFFC] text-lg" />
                  </button>
                </div>
              )}

              {showBottomArrow && (
                <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 z-10 animate-bounce">
                  <button
                    onClick={scrollToBottom}
                    className="w-10 h-10 bg-[#00FFFC]/20 hover:bg-[#00FFFC]/40 rounded-full flex items-center justify-center backdrop-blur-sm border border-[#00FFFC]/30 transition-all duration-300 hover:scale-110"
                  >
                    <FiChevronDown className="text-[#00FFFC] text-lg" />
                  </button>
                </div>
              )}

              <div
                ref={scrollContainerRef}
                onScroll={handleScroll}
                className="h-full overflow-y-auto scrollbar-hide pr-2"
                style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
              >
                {showSuggestions && suggestions.length > 0 && !isLoading && (
                  <div className="mb-6">
                    <h3 className="text-white/70 text-sm font-medium mb-3 flex items-center gap-2">
                      <FiSearch className="text-lg" />
                      Suggestions
                    </h3>
                    <div className="space-y-2">
                      {suggestions.map((suggestion, index) => (
                        <button
                          key={index}
                          onClick={() => handleSuggestionClick(suggestion)}
                          className="w-full text-left px-4 py-3 bg-white/5 hover:bg-white/10 rounded-xl text-white transition-colors backdrop-blur-sm border border-white/5 hover:border-white/20"
                        >
                          <div className="flex items-center gap-3">
                            <span className="text-lg">
                              {getResultIcon(suggestion.type)}
                            </span>
                            <div>
                              <div className="font-medium">
                                {suggestion.text}
                              </div>
                              <div className="text-sm text-white/60 capitalize">
                                {suggestion.type}
                              </div>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {!showSuggestions &&
                  searchQuery &&
                  !isLoading &&
                  renderSearchResults()}

                {!searchQuery && popularTags.length > 0 && (
                  <div className="mb-6">
                    <h3 className="text-white/70 text-sm font-medium mb-4 flex items-center gap-2">
                      <FiTag className="text-lg" />
                      Popular Tags
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {popularTags.map((tag, index) => (
                        <button
                          key={index}
                          onClick={() => handleTagClick(tag)}
                          className="px-4 py-2 bg-white/10 hover:bg-[#00FFFC]/20 hover:text-[#00FFFC] text-white rounded-full text-sm transition-all backdrop-blur-sm border border-white/10 hover:border-[#00FFFC]/50"
                        >
                          #{tag}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {!searchQuery && recentSearches.length > 0 && (
                  <div className="mb-6">
                    <h3 className="text-white/70 text-sm font-medium mb-4 flex items-center gap-2">
                      <FiClock className="text-lg" />
                      Recent Searches
                    </h3>
                    <div className="space-y-2">
                      {recentSearches.map((recent, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleTagClick(recent)}
                          className="w-full text-left px-4 py-3 bg-white/5 hover:bg-white/10 rounded-xl text-white transition-colors backdrop-blur-sm"
                        >
                          {recent}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {!searchQuery && (
                  <>
                    <div className="mb-6">
                      <h3 className="text-white/70 text-sm font-medium mb-4">
                        Quick Actions
                      </h3>
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          onClick={() => handleTagClick("upcoming races")}
                          className="p-4 bg-gradient-to-br from-blue-500/20 to-blue-600/20 rounded-xl text-white hover:from-blue-500/30 hover:to-blue-600/30 transition-all border border-blue-500/20"
                        >
                          <div className="text-2xl mb-2">🏁</div>
                          <div className="font-medium">Upcoming Races</div>
                        </button>
                        <button
                          onClick={() => handleTagClick("latest news")}
                          className="p-4 bg-gradient-to-br from-green-500/20 to-green-600/20 rounded-xl text-white hover:from-green-500/30 hover:to-green-600/30 transition-all border border-green-500/20"
                        >
                          <div className="text-2xl mb-2">📰</div>
                          <div className="font-medium">Latest News</div>
                        </button>
                        <button
                          onClick={() => handleTagClick("race highlights")}
                          className="p-4 bg-gradient-to-br from-purple-500/20 to-purple-600/20 rounded-xl text-white hover:from-purple-500/30 hover:to-purple-600/30 transition-all border border-purple-500/20"
                        >
                          <div className="text-2xl mb-2">📹</div>
                          <div className="font-medium">Race Highlights</div>
                        </button>
                        <button
                          onClick={() => handleTagClick("top players")}
                          className="p-4 bg-gradient-to-br from-orange-500/20 to-orange-600/20 rounded-xl text-white hover:from-orange-500/30 hover:to-orange-600/30 transition-all border border-orange-500/20"
                        >
                          <div className="text-2xl mb-2">🏆</div>
                          <div className="font-medium">Top Players</div>
                        </button>
                      </div>
                    </div>

                    <div className="pb-8" />
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2">
          <p className="text-white/40 text-sm text-center">
            Press{" "}
            <kbd className="px-2 py-1 bg-white/10 rounded text-xs">ESC</kbd> to
            close
          </p>
        </div>
      </div>
    </div>
  );
};

export default SearchOverlay;
