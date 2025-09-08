import React, { useEffect } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { SearchProvider } from "./context/SearchContext";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// Utility imports
import { preloadSearchData } from "./utils/searchDataLoader";

// Pages
import Home from "./pages/Home/Home";
import Registration from "./pages/Auth/Registration";
import Login from "./pages/Auth/Login";
import Sponsors from "./pages/Sponsors";
import Store from "./pages/Store/Store";
import NotFound from "./pages/NotFound";
import RacingSchedule from "./pages/Race/RacingSchedule";
import LiveCoverage from "./pages/LiveCoverage(Stream-Blog))/LiveCoverage";
import LiveStream from "./pages/LiveCoverage(Stream-Blog))/LiveStream";
import LiveBlog from "./pages/LiveCoverage(Stream-Blog))/LiveBlog";
import RacingResult from "./pages/Race/RaceResult";
import Standing from "./pages/Standing/Standing";
import PastRaceArchive from "./pages/Race/PastRaceAchive";
import DriverRiderProfile from "./pages/Player/DriverRiderProfile";
import DriversAndRiders from "./pages/Player/DriversAndRiders";
import Teams from "./pages/Team/Teams";
import TeamProfile from "./pages/Team/TeamProfile";
import HallOfFame from "./pages/HallOfFame";
import Event from "./pages/Race/Event";
import Rating from "./pages/Rating/Rating";
import PhotoGallery from "./pages/Media(Photo-Video))/PhotoGallery";
import Videos from "./pages/Media(Photo-Video))/Videos";
import NewsAndInsights from "./pages/Content(Blog-News)/NewsAndInsights";
import BlogPost from "./pages/Content(Blog-News)/BlogPost";
import PoolsAndQuizzes from "./pages/PoolsAndQuizzes";
import UserProfile from "./pages/User/UserProfile";
import Security from "./pages/User/Security";
import SearchResults from "./components/common/SearchResults";
import ProtectedRoute from "./components/ProtectedRoute";

const App = () => {
  useEffect(() => {
    const initializeApp = async () => {
      try {
        await preloadSearchData();
        console.log("Search data preloaded successfully");
      } catch (error) {
        console.warn("Failed to preload search data:", error);
      }
    };

    initializeApp();
  }, []);

  return (
    <AuthProvider>
      <Router>
        <SearchProvider>
          {/* Toast Notifications */}
          <ToastContainer
            position="bottom-center"
            autoClose={3000}
            theme="dark"
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
          />

          {/* Routes */}
          <Routes>
            {/* Auth Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Registration />} />

            {/* Home */}
            <Route path="/" element={<Home />} />

            {/* Search */}
            <Route path="/search" element={<SearchResults />} />

            {/* User Profile */}
            <Route
              path="/user/profile"
              element={
                <ProtectedRoute>
                  <UserProfile />
                </ProtectedRoute>
              }
            />
            <Route
              path="/user/security"
              element={
                <ProtectedRoute>
                  <Security />
                </ProtectedRoute>
              }
            />

            {/* Racing */}
            <Route path="/racing/schedule" element={<RacingSchedule />} />
            <Route
              path="/racing/live"
              element={
                <ProtectedRoute>
                  <LiveCoverage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/racing/live/stream/:streamId"
              element={
                <ProtectedRoute>
                  <LiveStream />
                </ProtectedRoute>
              }
            />
            <Route
              path="/racing/live/blog/:blogId"
              element={
                <ProtectedRoute>
                  <LiveBlog />
                </ProtectedRoute>
              }
            />
            <Route path="/racing/result" element={<RacingResult />} />
            <Route path="/racing/standing" element={<Standing />} />
            <Route
              path="/racing/result/past-race-archive/:id"
              element={
                <ProtectedRoute>
                  <PastRaceArchive />
                </ProtectedRoute>
              }
            />
            <Route
              path="/racing/event/:id"
              element={
                <ProtectedRoute>
                  <Event />
                </ProtectedRoute>
              }
            />

            {/* People */}
            <Route path="/people/player" element={<DriversAndRiders />} />
            <Route
              path="/people/player/profile/:id"
              element={
                <ProtectedRoute>
                  <DriverRiderProfile />
                </ProtectedRoute>
              }
            />
            <Route path="/people/teams" element={<Teams />} />
            <Route
              path="/people/team/profile/:id"
              element={
                <ProtectedRoute>
                  <TeamProfile />
                </ProtectedRoute>
              }
            />
            <Route path="/people/hall-of-fame" element={<HallOfFame />} />

            {/* Fan Zone */}
            <Route
              path="/fan-zone/ratings"
              element={
                <ProtectedRoute>
                  <Rating />
                </ProtectedRoute>
              }
            />
            <Route
              path="/fan-zone/pool-quiz"
              element={
                <ProtectedRoute>
                  <PoolsAndQuizzes />
                </ProtectedRoute>
              }
            />

            {/* Media */}
            <Route path="/media/photos" element={<PhotoGallery />} />
            <Route path="/media/videos" element={<Videos />} />
            <Route path="/media/news-insights" element={<NewsAndInsights />} />
            <Route
              path="/media/news-insights/blog/:id"
              element={
                <ProtectedRoute>
                  <BlogPost />
                </ProtectedRoute>
              }
            />

            {/* Commercial */}
            <Route path="/sponsors" element={<Sponsors />} />
            <Route path="/store" element={<Store />} />

            {/* 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </SearchProvider>
      </Router>
    </AuthProvider>
  );
};

export default App;
