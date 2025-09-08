import { 
  raceAPI, 
  newsAPI, 
  playersAPI, 
  teamsAPI, 
  photoAPI, 
  videosAPI 
} from './api';

export const preloadSearchData = async () => {
  try {
    const [
      races,
      news,
      players,
      teams,
      photos,
      videos
    ] = await Promise.allSettled([
      raceAPI.getAllRaces(),
      newsAPI.getAllNews(),
      playersAPI.getPublicPlayers({ limit: 100 }),
      teamsAPI.getPublicTeams({ limit: 50 }),
      photoAPI.getPublicGalleries({ limit: 50 }),
      videosAPI.getPublicVideos({ limit: 50 })
    ]);

    const searchData = {
      races: races.status === 'fulfilled' ? (races.value?.races || races.value?.data || []) : [],
      news: news.status === 'fulfilled' ? (news.value?.newsAndBlogs || news.value?.data || []).filter(item => item.type === 'News') : [],
      blogs: news.status === 'fulfilled' ? (news.value?.newsAndBlogs || news.value?.data || []).filter(item => item.type === 'Blog') : [],
      players: players.status === 'fulfilled' ? (players.value?.players || players.value?.data || []) : [],
      teams: teams.status === 'fulfilled' ? (teams.value?.teams || teams.value?.data || []) : [],
      photos: photos.status === 'fulfilled' ? (photos.value?.galleries || photos.value?.data || []) : [],
      videos: videos.status === 'fulfilled' ? (videos.value?.videos || videos.value?.data || []) : [],
      liveCoverage: [] 
    };

    if (typeof window !== 'undefined') {
      window.__PRELOADED_SEARCH_DATA__ = searchData;
    }

    return searchData;
  } catch (error) {
    console.error('Failed to preload search data:', error);
    return {
      races: [],
      news: [],
      blogs: [],
      players: [],
      teams: [],
      photos: [],
      videos: [],
      liveCoverage: []
    };
  }
};

export const getSearchData = async () => {
  if (typeof window !== 'undefined' && window.__PRELOADED_SEARCH_DATA__) {
    return window.__PRELOADED_SEARCH_DATA__;
  }
  
  return await preloadSearchData();
};

export const clearSearchCache = () => {
  if (typeof window !== 'undefined') {
    delete window.__PRELOADED_SEARCH_DATA__;
  }
};

export const refreshSearchData = async () => {
  clearSearchCache();
  return await preloadSearchData();
};

export default {
  preloadSearchData,
  getSearchData,
  clearSearchCache,
  refreshSearchData
};