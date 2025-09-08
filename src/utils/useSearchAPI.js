import { useState, useCallback, useRef } from 'react';
import { searchAPI } from './api';

export const useSearchAPI = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [results, setResults] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [popularTags, setPopularTags] = useState([]);
  
  const abortControllerRef = useRef(null);

  const search = useCallback(async (query, options = {}) => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Create new abort controller
    abortControllerRef.current = new AbortController();

    if (!query || query.trim().length === 0) {
      setResults(null);
      setError(null);
      return null;
    }

    setLoading(true);
    setError(null);

    try {
      const searchParams = {
        q: query.trim(),
        type: options.type || 'all',
        limit: options.limit || 10,
        page: options.page || 1,
        ...options.params
      };

      const response = await searchAPI.universalSearch(searchParams);
      
      if (response.success) {
        setResults(response);
        return response;
      } else {
        setError(response.message || 'Search failed');
        return null;
      }
    } catch (err) {
      if (err.name === 'AbortError') {
        return null;
      }
      const errorMessage = err?.message || 'Search failed';
      setError(errorMessage);
      console.error('Search error:', err);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const getSuggestions = useCallback(async (query, options = {}) => {
    if (!query || query.trim().length < 2) {
      setSuggestions([]);
      return [];
    }

    try {
      const response = await searchAPI.getSearchSuggestions(query);
      
      if (response.success && Array.isArray(response.suggestions)) {
        const limitedSuggestions = response.suggestions.slice(0, options.limit || 8);
        setSuggestions(limitedSuggestions);
        return limitedSuggestions;
      }
      
      setSuggestions([]);
      return [];
    } catch (err) {
      console.error('Failed to get suggestions:', err);
      setSuggestions([]);
      return [];
    }
  }, []);

  const getPopularTags = useCallback(async (options = {}) => {
    try {
      const response = await searchAPI.getPopularTags({
        type: options.type || 'all',
        limit: options.limit || 20
      });

      if (response.success && response.tags) {
        const tags = Array.isArray(response.tags) 
          ? response.tags.map(tag => typeof tag === 'string' ? tag : tag.tag)
          : [];
        
        setPopularTags(tags);
        return tags;
      }

      setPopularTags([]);
      return [];
    } catch (err) {
      console.error('Failed to get popular tags:', err);
      setPopularTags([]);
      return [];
    }
  }, []);

  const clearResults = useCallback(() => {
    setResults(null);
    setError(null);
    setSuggestions([]);
  }, []);

  const cancelSearch = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  }, []);

  return {
    // State
    loading,
    error,
    results,
    suggestions,
    popularTags,
    
    // Actions
    search,
    getSuggestions,
    getPopularTags,
    clearResults,
    cancelSearch,
  };
};

export default useSearchAPI;