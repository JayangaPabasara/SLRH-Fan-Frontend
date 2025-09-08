import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.MODE === "production"
      ? import.meta.env.VITE_API_URL 
      : import.meta.env.VITE_API_URL_DEV || "http://localhost:3000/api", // fallback for dev
  timeout: 10000,
});

api.interceptors.request.use((config) => {
  const fanUser = localStorage.getItem("fanUser");
  if (fanUser) {
    try {
      const parsedUser = JSON.parse(fanUser);
      if (parsedUser.token) {
        config.headers.Authorization = `Bearer ${parsedUser.token}`;
      }
    } catch (error) {
      console.error("Error parsing fan user token:", error);
      localStorage.removeItem("fanUser");
    }
  }
  return config;
});

api.interceptors.request.use((config) => {
  const slrhUser = localStorage.getItem("slrhUser");
  if (slrhUser) {
    try {
      const parsedUser = JSON.parse(slrhUser);
      if (parsedUser.token) {
        config.headers.Authorization = `Bearer ${parsedUser.token}`;
      }
    } catch (error) {
      console.error("Error parsing user token:", error);
      localStorage.removeItem("slrhUser");
    }
  }
  return config;
});

// Race API
export const raceAPI = {
  getAllRaces: async () => {
    const response = await api.get("/race/public/fetch");
    return response.data;
  },
  getLatestRace: async () => {
    const response = await api.get("/race/public/fetch/latest");
    return response.data;
  },
  getRaceById: async (id) => {
    const response = await api.get(`/race/public/fetch/${id}`);
    return response.data;
  },
  getRaceWithDetails: async (id) => {
    const response = await api.get(`/race/public/fetch-with-details/${id}`);
    return response.data;
  },
  addRating: async (id, ratingData) => {
    const response = await api.post(`/race/add-rating/${id}`, ratingData);
    return response.data;
  },
  getRatings: async (id) => {
    const response = await api.get(`/race/ratings/${id}`);
    return response.data;
  },
  notify: async ({ email, raceId }) => {
    const response = await api.post("/notifications/notify", { email, raceId });
    return response.data;
  },
  toggleRaceVote: async (raceId) => {
    const response = await api.post(`/race/${raceId}/vote`);
    return response.data;
  },
};

// News API
export const newsAPI = {
  getAllNews: async () => {
    const response = await api.get("/news-and-blogs/public/fetch");
    return response.data;
  },

  getLatestNews: async () => {
    const response = await api.get("/news-and-blogs/public/fetch/latest");
    return response.data;
  },

  getNewsById: async (id) => {
    const response = await api.get(`/news-and-blogs/public/fetch/${id}`);
    return response.data;
  },

  getPublicBlogs: async () => {
    const response = await api.get("/news-and-blogs/public/blogs");
    return response.data;
  },

  getPublicNews: async () => {
    const response = await api.get("/news-and-blogs/public/news");
    return response.data;
  },

  addComment: async (id, payload = {}) => {
    const response = await api.post(
      `/news-and-blogs/public/${id}/comment`,
      payload
    );
    return response.data;
  },

  subscribePublic: async (payload = {}) => {
    const response = await api.post(
      `/news-and-blogs/public/subscribe`,
      payload
    );
    return response.data;
  },
};

// Standing Result API
export const standingsAPI = {
  getTopPlayers: async (limit = 2) => {
    const response = await api.get(`/standing/public/top?limit=${limit}`);
    return response.data;
  },
  getAllPlayers: async () => {
    const response = await api.get("/standing/public/all");
    return response.data;
  },
};

// Race Results API
export const raceResultAPI = {
  getResultsByRaceId: async (id) => {
    const response = await api.get(
      `/race-results/fetch-public-race-result/${id}`
    );
    return response.data;
  },
};

// Players API
export const playersAPI = {
  getPublicPlayers: async (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") query.append(k, v);
    });
    const response = await api.get(`/player/public/fetch?${query.toString()}`);
    return response.data;
  },

  getPublicPlayerById: async (id) => {
    const response = await api.get(`/player/public/fetch/${id}`);
    return response.data;
  },

  getPublicFilters: async () => {
    const response = await api.get("/player/public/fetch/filters");
    return response.data;
  },

  addPublicRating: async (id, ratingData) => {
    let fanId = null;
    try {
      const fanUserRaw = localStorage.getItem("fanUser");
      if (fanUserRaw) {
        const parsedFan = JSON.parse(fanUserRaw);
        fanId = parsedFan.userId || parsedFan._id || parsedFan.id || null;
      }
      if (!fanId) {
        const slrhRaw = localStorage.getItem("slrhUser");
        if (slrhRaw) {
          const parsed = JSON.parse(slrhRaw);
          fanId = parsed.userId || parsed._id || parsed.id || null;
        }
      }
    } catch (e) {
      console.error("Error reading fan user from localStorage", e);
    }

    const payload = { ...(ratingData || {}) };
    if (fanId) payload.fan = fanId;

    const response = await api.post(`/player/public/rate/${id}`, payload);
    return response.data;
  },

  togglePlayerVote: async (playerId) => {
    const response = await api.post(`/player/${playerId}/vote`);
    return response.data;
  },
  getFeaturedPlayers: async (params = {}) => {
    const query = new URLSearchParams();
    Object.entries({ ...params, isFeatured: true }).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") query.append(k, v);
    });
    const response = await api.get(`/player/public/fetch?${query.toString()}`);
    return response.data;
  },
};

// Teams API
export const teamsAPI = {
  getPublicTeams: async (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") query.append(k, v);
    });
    const response = await api.get(`/team/public/fetch?${query.toString()}`);
    return response.data;
  },

  getPublicTeamById: async (id) => {
    const response = await api.get(`/team/public/fetch/${id}`);
    return response.data;
  },

  getPublicFilters: async () => {
    const response = await api.get("/team/public/filters");
    return response.data;
  },

  addTeamRating: async (id, ratingData) => {
    let fanId = null;
    try {
      const fanUserRaw = localStorage.getItem("fanUser");
      if (fanUserRaw) {
        const parsedFan = JSON.parse(fanUserRaw);
        fanId = parsedFan.userId || parsedFan._id || parsedFan.id || null;
      }
      if (!fanId) {
        const slrhRaw = localStorage.getItem("slrhUser");
        if (slrhRaw) {
          const parsed = JSON.parse(slrhRaw);
          fanId = parsed.userId || parsed._id || parsed.id || null;
        }
      }
    } catch (e) {
      console.error("Error reading fan user from localStorage", e);
    }

    const payload = { ...(ratingData || {}) };
    if (fanId) payload.fan = fanId;

    const response = await api.post(`/team/rate/${id}`, payload);
    return response.data;
  },

  getTeamRatings: async (id, params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") query.append(k, v);
    });
    const response = await api.get(`/team/ratings/${id}?${query.toString()}`);
    return response.data;
  },

  deleteTeamRating: async (teamId, ratingId) => {
    const response = await api.delete(`/team/ratings/${teamId}/${ratingId}`);
    return response.data;
  },

  getTeamStatistics: async () => {
    const response = await api.get("/team/public/statistics");
    return response.data;
  },

  searchTeams: async (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") query.append(k, v);
    });
    const response = await api.get(`/team/public/search?${query.toString()}`);
    return response.data;
  },

  toggleTeamVote: async (teamId) => {
    const response = await api.post(`/team/${teamId}/vote`);
    return response.data;
  },
};

// Photo API
export const photoAPI = {
  getPublicGalleries: async (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") query.append(k, v);
    });
    const response = await api.get(`/photo/public?${query.toString()}`);
    return response.data;
  },
  getHighlightPhotos: async () => {
    const response = await api.get("/photo/public/highlight");
    return response.data;
  },
};

// Video API
export const videosAPI = {
  getPublicVideos: async (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") query.append(k, v);
    });
    const response = await api.get(`/video/public?${query.toString()}`);
    return response.data;
  },

  getHighlightVideos: async (params = {}) => {
    const q = { ...params, isHighlight: true };
    return await videosAPI.getPublicVideos(q);
  },
};

// Search API
const buildQuery = (params = {}) => {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") q.append(k, v);
  });
  return q.toString();
};

export const searchAPI = {
  universalSearch: async (params = {}) => {
    const qs = buildQuery(params);
    const res = await api.get(`/search?${qs}`);
    return res.data;
  },

  getPopularTags: async (params = {}) => {
    const qs = buildQuery(params);
    const res = await api.get(`/search/tags/popular?${qs}`);
    return res.data;
  },

  getSearchSuggestions: async (q) => {
    if (!q || q.trim().length < 1) return { success: true, suggestions: [] };
    const res = await api.get(`/search/suggestions?q=${encodeURIComponent(q)}`);
    return res.data;
  },

  searchByType: async (type, params = {}) => {
    return await searchAPI.universalSearch({ ...params, type });
  },
};

export default api;
