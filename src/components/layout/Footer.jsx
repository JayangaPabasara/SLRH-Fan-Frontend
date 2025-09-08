import React from "react";
import { Link } from "react-router-dom";
import logo from "../../assets/icon/logo.png";

const Footer = () => {
  return (
    <footer className="w-full bg-neutral-800 text-white font-roboto px-8 py-12">
      <div className="max-w-6xl mx-auto grid gap-8 grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5">
        {/* Logo */}
        <div className="flex flex-col items-start">
          <Link to="/">
            <img src={logo} alt="SLRH Logo" className="h-24 w-auto mb-6" />
          </Link>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="font-semibold mb-2">Quick Links</h4>
          <ul className="space-y-1">
            <li>
              <Link
                to="/"
                className="hover:text-[#00FFFC] text-sm hover:underline underline-offset-2"
              >
                Home
              </Link>
            </li>
            <li>
              <Link
                to="/racing/schedule"
                className="hover:text-[#00FFFC] text-sm hover:underline underline-offset-2"
              >
                Racing Schedule
              </Link>
            </li>
            <li>
              <Link
                to="/racing/live"
                className="hover:text-[#00FFFC] text-sm hover:underline underline-offset-2"
              >
                Live Coverage
              </Link>
            </li>
            <li>
              <Link
                to="/racing/result"
                className="hover:text-[#00FFFC] text-sm hover:underline underline-offset-2"
              >
                Latest Results
              </Link>
            </li>
            <li>
              <Link
                to="/racing/standing"
                className="hover:text-[#00FFFC] text-sm hover:underline underline-offset-2"
              >
                Championship Standings
              </Link>
            </li>
          </ul>
        </div>

        {/* About */}
        <div>
          <h4 className="font-semibold mb-2">About</h4>
          <ul className="space-y-1">
            <li>
              <Link
                to="/sponsors"
                className="hover:text-[#00FFFC] text-sm hover:underline underline-offset-2"
              >
                Sponsors
              </Link>
            </li>
            <li>
              <Link
                to="/people/hall-of-fame"
                className="hover:text-[#00FFFC] text-sm hover:underline underline-offset-2"
              >
                Hall of Fame
              </Link>
            </li>
            <li>
              <Link
                to="/store"
                className="hover:text-[#00FFFC] text-sm hover:underline underline-offset-2"
              >
                Store
              </Link>
            </li>
          </ul>
        </div>

        {/* People & Teams */}
        <div>
          <h4 className="font-semibold mb-2">People & Teams</h4>
          <ul className="space-y-1">
            <li>
              <Link
                to="/people/player"
                className="hover:text-[#00FFFC] text-sm hover:underline underline-offset-2"
              >
                Riders & Drivers
              </Link>
            </li>
            <li>
              <Link
                to="/people/teams"
                className="hover:text-[#00FFFC] text-sm hover:underline underline-offset-2"
              >
                Teams
              </Link>
            </li>
            <li>
              <Link
                to="/fan-zone/ratings"
                className="hover:text-[#00FFFC] text-sm hover:underline underline-offset-2"
              >
                Ratings
              </Link>
            </li>
          </ul>
        </div>

        {/* Media */}
        <div>
          <h4 className="font-semibold mb-2">Media</h4>
          <ul className="space-y-1">
            <li>
              <Link
                to="/media/news-insights"
                className="hover:text-[#00FFFC] text-sm hover:underline underline-offset-2"
              >
                News & Insights
              </Link>
            </li>
            <li>
              <Link
                to="/media/photos"
                className="hover:text-[#00FFFC] text-sm hover:underline underline-offset-2"
              >
                Photo Galleries
              </Link>
            </li>
            <li>
              <Link
                to="/media/videos"
                className="hover:text-[#00FFFC] text-sm hover:underline underline-offset-2"
              >
                Videos
              </Link>
            </li>
          </ul>
        </div>

        {/* Fan Zone */}
        <div>
          <h4 className="font-semibold mb-2">Fan Zone</h4>
          <ul className="space-y-1">
            <li>
              <Link
                to="/fan-zone/pool-quiz"
                className="hover:text-[#00FFFC] text-sm hover:underline underline-offset-2"
              >
                Pools & Quizzes
              </Link>
            </li>
            <li>
              <Link
                to="/fan-zone/ratings"
                className="hover:text-[#00FFFC] text-sm hover:underline underline-offset-2"
              >
                Ratings
              </Link>
            </li>
          </ul>
        </div>

        {/* User */}
        <div>
          <h4 className="font-semibold mb-2">User</h4>
          <ul className="space-y-1">
            <li>
              <Link
                to="/login"
                className="hover:text-[#00FFFC] text-sm hover:underline underline-offset-2"
              >
                Login
              </Link>
            </li>
            <li>
              <Link
                to="/register"
                className="hover:text-[#00FFFC] text-sm hover:underline underline-offset-2"
              >
                Register
              </Link>
            </li>
            <li>
              <Link
                to="/user/profile"
                className="hover:text-[#00FFFC] text-sm hover:underline underline-offset-2"
              >
                Profile
              </Link>
            </li>
            <li>
              <Link
                to="/user/security"
                className="hover:text-[#00FFFC] text-sm hover:underline underline-offset-2"
              >
                Security
              </Link>
            </li>
          </ul>
        </div>
      </div>

      {/* Footer bottom */}
      <div className="mt-12 text-center text-gray-400 text-xs">
        © {new Date().getFullYear()} Sri Lanka Racing Hub (SLRH). All rights
        reserved.
      </div>
    </footer>
  );
};

export default Footer;
