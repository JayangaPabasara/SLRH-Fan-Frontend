import React, { createContext, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import SearchOverlay from "../components/common/SearchOverlay";
import { searchAPI } from "../utils/api";

const SearchContext = createContext();

export const useSearch = () => {
  const context = useContext(SearchContext);
  if (!context) {
    throw new Error("useSearch must be used within SearchProvider");
  }
  return context;
};

export const SearchProvider = ({ children }) => {
  const [showSearch, setShowSearch] = useState(false);
  const [searchResults, setSearchResults] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSearchResults = async (results, query, options = {}) => {
    if (!options.preview) {
      setSearchResults(results);
      setSearchQuery(query);
      setShowSearch(false);
      navigate(`/search?q=${encodeURIComponent(query)}`);
    } else {
      setSearchResults(results);
    }
  };

  const handleNavigate = (type, id) => {
    setShowSearch(false);

    const routes = {
      race: `/racing/event/${id}`,
      news: `/media/news-insights/blog/${id}`,
      blog: `/media/news-insights/blog/${id}`,
      video: `/media/videos`,
      photo: `/media/photos`,
      live: `/racing/live`,
      player: `/people/player/profile/${id}`,
      team: `/people/team/profile/${id}`,
    };

    const route = routes[type] || "/";
    navigate(route);
  };

  const handleSearch = (query) => {
    setSearchQuery(query);
    handleSearchResults(null, query, { preview: false });
  };

  const performSearch = async (query, type = "all", options = {}) => {
    if (!query || query.trim().length < 1) {
      return { success: false, results: [], message: "Query is required" };
    }

    setIsLoading(true);

    try {
      const response = await searchAPI.universalSearch({
        q: query.trim(),
        type,
        limit: options.limit || 10,
        page: options.page || 1,
      });

      if (response.success) {
        setSearchResults(response.results);
        setSearchQuery(query);
        return response;
      } else {
        return { success: false, results: [], message: "Search failed" };
      }
    } catch (error) {
      console.error("Search error:", error);
      return {
        success: false,
        results: [],
        message: error.message || "Search failed",
      };
    } finally {
      setIsLoading(false);
    }
  };

  // Get search suggestions
  const getSearchSuggestions = async (query) => {
    if (!query || query.trim().length < 2) {
      return [];
    }

    try {
      const response = await searchAPI.getSearchSuggestions(query);
      if (response.success && Array.isArray(response.suggestions)) {
        return response.suggestions;
      }
      return [];
    } catch (error) {
      console.error("Failed to get suggestions:", error);
      return [];
    }
  };

  // Get popular tags
  const getPopularTags = async (options = {}) => {
    try {
      const response = await searchAPI.getPopularTags({
        type: options.type || "all",
        limit: options.limit || 20,
      });
      if (response.success && Array.isArray(response.tags)) {
        return response.tags;
      }
      return [];
    } catch (error) {
      console.error("Failed to get popular tags:", error);
      return [];
    }
  };

  const openSearch = () => setShowSearch(true);
  const closeSearch = () => setShowSearch(false);
  const clearResults = () => {
    setSearchResults(null);
    setSearchQuery("");
  };

  const contextValue = {
    // State
    showSearch,
    searchResults,
    searchQuery,
    isLoading,

    // Actions
    setShowSearch,
    openSearch,
    closeSearch,
    clearResults,
    handleSearchResults,
    handleNavigate,
    handleSearch,
    performSearch,
    getSearchSuggestions,
    getPopularTags,
  };

  return (
    <SearchContext.Provider value={contextValue}>
      {children}

      {/* Global Search */}
      <SearchOverlay
        isOpen={showSearch}
        onClose={closeSearch}
        onSearch={handleSearch}
        onNavigate={handleNavigate}
      />
    </SearchContext.Provider>
  );
};

export default SearchContext;
