import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  FiSearch,
  FiFilter,
  FiArrowRight,
  FiCalendar,
  FiUser,
  FiUsers,
  FiImage,
  FiVideo,
  FiFileText,
  FiRadio,
  FiClock,
  FiTag,
} from "react-icons/fi";
import Navbar from "../layout/NavBar";
import Footer from "../layout/Footer";
import { useSearchAPI } from "../../utils/useSearchAPI";

const SearchResults = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { loading, error, results, search, getPopularTags, popularTags } =
    useSearchAPI();

  const [activeFilter, setActiveFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [recentSearches, setRecentSearches] = useState([]);

  // Get search query from URL
  const queryParams = new URLSearchParams(location.search);
  const searchQuery = queryParams.get("q") || "";

  // Load recent searches and popular tags on mount
  useEffect(() => {
    loadRecentSearches();
    getPopularTags({ limit: 10 });
  }, []);

  useEffect(() => {
    if (searchQuery) {
      performSearch(searchQuery, activeFilter, 1);
    }
  }, [searchQuery, activeFilter]);

  const loadRecentSearches = () => {
    try {
      const stored = localStorage.getItem("recentSearches");
      if (stored) {
        const searches = JSON.parse(stored);
        if (Array.isArray(searches)) {
          setRecentSearches(searches.slice(0, 5));
        }
      }
    } catch (error) {
      console.error("Failed to load recent searches:", error);
    }
  };

  const performSearch = async (query, type = "all", page = 1) => {
    if (!query?.trim()) return;

    const response = await search(query, {
      type,
      page,
      limit: 12,
    });

    if (response) {
      if (type === "all") {
        setHasMore(false);
      } else {
        setHasMore(response.hasMore || false);
      }
      setCurrentPage(page);
    }
  };

  // Get totals for filter buttons
  const getTotalResults = () => {
    if (!results) return 0;

    if (activeFilter === "all" && results.results) {
      return (
        results.total ||
        Object.values(results.results).reduce(
          (total, arr) => total + (Array.isArray(arr) ? arr.length : 0),
          0
        )
      );
    } else if (results.results) {
      return Array.isArray(results.results) ? results.results.length : 0;
    }

    return 0;
  };

  const getFilterCounts = () => {
    if (!results?.results) return {};

    if (activeFilter === "all" && typeof results.results === "object") {
      return Object.keys(results.results).reduce((counts, key) => {
        counts[key] = Array.isArray(results.results[key])
          ? results.results[key].length
          : 0;
        return counts;
      }, {});
    }

    return {
      [activeFilter]: Array.isArray(results.results)
        ? results.results.length
        : 0,
    };
  };

  const filterCounts = getFilterCounts();
  const totalResults = getTotalResults();

  const filterOptions = [
    { key: "all", label: "All Results", count: totalResults },
    { key: "races", label: "Races", count: filterCounts.races || 0 },
    { key: "news", label: "News", count: filterCounts.news || 0 },
    { key: "blogs", label: "Blogs", count: filterCounts.blogs || 0 },
    { key: "videos", label: "Videos", count: filterCounts.videos || 0 },
    { key: "photos", label: "Photos", count: filterCounts.photos || 0 },
    {
      key: "live",
      label: "Live Coverage",
      count: filterCounts.liveCoverage || 0,
    },
    { key: "players", label: "Players", count: filterCounts.players || 0 },
    { key: "teams", label: "Teams", count: filterCounts.teams || 0 },
  ];

  // Handle filter change
  const handleFilterChange = (filterKey) => {
    setActiveFilter(filterKey);
    setCurrentPage(1);
  };

  // Get flattened results for display
  const getAllResults = () => {
    if (!results?.results) return [];

    if (activeFilter === "all" && typeof results.results === "object") {
      const orderedKeys = [
        "races",
        "news",
        "blogs",
        "videos",
        "photos",
        "liveCoverage",
        "players",
        "teams",
      ];
      const items = [];
      orderedKeys.forEach((k) => {
        if (Array.isArray(results.results[k])) {
          items.push(...results.results[k]);
        }
      });
      return items;
    } else {
      return Array.isArray(results.results) ? results.results : [];
    }
  };

  const allResults = getAllResults();

  // Handle result click
  const handleResultClick = (result) => {
    if (!result) return;

    const routes = {
      race: `/racing/event/${result._id || result.id}`,
      news: `/media/news-insights/blog/${result._id || result.id}`,
      blog: `/media/news-insights/blog/${result._id || result.id}`,
      video: `/media/videos`,
      photo: `/media/photos`,
      live: `/racing/live`,
      player: `/people/player/profile/${result._id || result.id}`,
      team: `/people/team/profile/${result._id || result.id}`,
    };

    const route = routes[result.type] || "/";
    navigate(route);
  };

  const handleRecentSearchClick = (query) => {
    navigate(`/search?q=${encodeURIComponent(query)}`);
  };

  const handleTagClick = (tag) => {
    navigate(`/search?q=${encodeURIComponent(tag)}`);
  };

  const getResultIcon = (type) => {
    const iconMap = {
      race: FiCalendar,
      news: FiFileText,
      blog: FiFileText,
      video: FiVideo,
      photo: FiImage,
      live: FiRadio,
      player: FiUser,
      team: FiUsers,
    };
    return iconMap[type] || FiFileText;
  };

  const getResultColor = (type) => {
    const colorMap = {
      race: "bg-blue-500",
      news: "bg-green-500",
      blog: "bg-purple-500",
      video: "bg-red-500",
      photo: "bg-pink-500",
      live: "bg-orange-500",
      player: "bg-indigo-500",
      team: "bg-teal-500",
    };
    return colorMap[type] || "bg-gray-500";
  };

  const loadMore = () => {
    if (activeFilter === "all" || !hasMore) return;
    performSearch(searchQuery, activeFilter, currentPage + 1);
  };

  return (
    <div className="min-h-screen bg-neutral-900">
      <Navbar />

      <div className="container mt-18 mx-auto px-4 py-8">
        {/* Search Header */}
        <div className="bg-blue-500/20 border border-white/10 rounded-lg shadow-sm p-6 mb-8">
          <div className="flex items-center gap-3 mb-4">
            <FiSearch className="text-2xl text-gray-300" />
            <h1 className="text-2xl font-bold text-gray-200">Search Results</h1>
          </div>

          {searchQuery ? (
            <p className="text-gray-400 mb-4">
              Showing results for:{" "}
              <span className="font-semibold text-gray-200">
                "{searchQuery}"
              </span>
            </p>
          ) : (
            <p className="text-gray-600 mb-4">
              Enter a search query to get started
            </p>
          )}

          <div className="text-sm text-gray-500">
            {loading ? "Searching..." : `${totalResults} results found`}
            {error && <span className="text-red-500 ml-3">Error: {error}</span>}
          </div>
        </div>

        {/* Filters */}
        <div className="bg-blue-500/20 border border-white/10 rounded-lg shadow-sm p-6 mb-8">
          <div className="flex items-center gap-2 mb-4">
            <FiFilter className="text-lg text-gray-300" />
            <h2 className="text-lg font-semibold text-gray-200">
              Filter Results
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {filterOptions.map((filter) => (
              <button
                key={filter.key}
                onClick={() => handleFilterChange(filter.key)}
                disabled={loading}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all disabled:opacity-50 ${
                  activeFilter === filter.key
                    ? "bg-blue-500 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {filter.label}
                {filter.count > 0 && (
                  <span className="ml-2 text-xs">({filter.count})</span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Results or Empty State */}
        <div className="bg-blue-500/20 border border-white/20 rounded-lg shadow-sm p-6">
          {!searchQuery ? (
            <div className="text-center py-12">
              <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                {/* Recent Searches */}
                {recentSearches.length > 0 && (
                  <div className="text-left">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <FiClock className="text-gray-500" />
                      Recent Searches
                    </h3>
                    <div className="space-y-2">
                      {recentSearches.map((recent, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleRecentSearchClick(recent)}
                          className="block w-full text-left px-4 py-2 bg-gray-50 hover:bg-gray-100 rounded-lg text-gray-700 transition-colors"
                        >
                          {recent}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Popular Tags */}
                {popularTags.length > 0 && (
                  <div className="text-left">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <FiTag className="text-gray-500" />
                      Popular Tags
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {popularTags.map((tag, index) => (
                        <button
                          key={index}
                          onClick={() => handleTagClick(tag)}
                          className="px-3 py-1 bg-blue-50 text-blue-600 text-sm rounded-full hover:bg-blue-100 transition-colors"
                        >
                          #{tag}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" />
              <span className="ml-3 text-gray-600">Searching...</span>
            </div>
          ) : allResults.length === 0 ? (
            <div className="text-center py-12">
              <FiSearch className="text-6xl text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-700 mb-2">
                No results found
              </h3>
              <p className="text-gray-500 mb-6">
                Try adjusting your search terms or filters
              </p>
              <button
                onClick={() => navigate("/")}
                className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition-colors"
              >
                Back to Home
              </button>
            </div>
          ) : (
            // Results display
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {allResults.map((result, index) => {
                  const IconComponent = getResultIcon(result.type);
                  const keyId = result._id || result.id || index;

                  return (
                    <div
                      key={`${result.type}-${keyId}`}
                      onClick={() => handleResultClick(result)}
                      className="border border-gray-200 rounded-lg p-6 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer group"
                    >
                      <div className="flex items-start gap-4 mb-4">
                        <div
                          className={`w-12 h-12 rounded-lg flex items-center justify-center text-white ${getResultColor(
                            result.type
                          )}`}
                        >
                          <IconComponent className="text-lg" />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded capitalize font-medium">
                              {result.type}
                            </span>
                          </div>

                          <h3 className="font-semibold text-gray-900 line-clamp-2 group-hover:text-blue-600 transition-colors">
                            {result.searchTitle ||
                              result.title ||
                              result.name ||
                              "Untitled"}
                          </h3>
                        </div>

                        <FiArrowRight className="text-gray-400 group-hover:text-blue-500 transition-colors" />
                      </div>

                      {result.searchDescription && (
                        <p className="text-gray-600 text-sm line-clamp-3 mb-4">
                          {result.searchDescription}
                        </p>
                      )}

                      {result.searchImage && (
                        <div className="mb-4">
                          <img
                            src={result.searchImage}
                            alt={result.searchTitle || "Result image"}
                            className="w-full h-32 object-cover rounded-lg"
                            onError={(e) => {
                              e.target.style.display = "none";
                            }}
                          />
                        </div>
                      )}

                      {result.tags && result.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {result.tags.slice(0, 3).map((tag, tagIndex) => (
                            <span
                              key={tagIndex}
                              className="px-2 py-1 bg-blue-50 text-blue-600 text-xs rounded"
                            >
                              #{tag}
                            </span>
                          ))}
                          {result.tags.length > 3 && (
                            <span className="text-gray-400 text-xs py-1">
                              +{result.tags.length - 3} more
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Load more button */}
              {activeFilter !== "all" && hasMore && (
                <div className="flex justify-center mt-8">
                  <button
                    onClick={loadMore}
                    disabled={loading}
                    className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? "Loading..." : "Load More Results"}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default SearchResults;
