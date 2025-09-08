import React, { useState, useEffect, useRef } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FiSearch,
  FiMenu,
  FiX,
  FiUser,
  FiLogOut,
  FiSettings,
  FiChevronDown,
} from "react-icons/fi";
import { GoHomeFill } from "react-icons/go";
import { GiRaceCar } from "react-icons/gi";
import { BsFillPeopleFill } from "react-icons/bs";
import { MdPermMedia, MdSecurity } from "react-icons/md";
import { GoSponsorTiers } from "react-icons/go";
import { FaStore, FaUserShield } from "react-icons/fa";
import { RiTeamFill } from "react-icons/ri";
import logo from "../../assets/icon/logo.png";
import { User } from "lucide-react";
import { useSearch } from "../../context/SearchContext";

const MENU = [
  { label: "Home", to: "/", icon: GoHomeFill },

  {
    label: "Racing",
    icon: GiRaceCar,
    children: [
      { label: "Racing Schedule", to: "/racing/schedule" },
      { label: "Live Coverage", to: "/racing/live" },
      { label: "Results", to: "/racing/result" },
      { label: "Standings", to: "/racing/standing" },
    ],
  },

  {
    label: "People",
    icon: BsFillPeopleFill,
    children: [
      { label: "Riders & Drivers", to: "/people/player" },
      { label: "Teams", to: "/people/teams" },
      { label: "Hall of Fame", to: "/people/hall-of-fame" },
    ],
  },

  {
    label: "Fan Zone",
    icon: RiTeamFill,
    children: [
      { label: "Ratings", to: "/fan-zone/ratings" },
      { label: "Polls & Quizzes", to: "/fan-zone/pool-quiz" },
    ],
  },

  {
    label: "Media",
    icon: MdPermMedia,
    children: [
      { label: "Photo Galleries", to: "/media/photos" },
      { label: "Videos", to: "/media/videos" },
      { label: "News & Insights", to: "/media/news-insights" },
    ],
  },

  { label: "Sponsors", to: "/sponsors", icon: GoSponsorTiers },
  { label: "Store", to: "/store", icon: FaStore },
];

const NavBar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [hideNav, setHideNav] = useState(false);
  const [user, setUser] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);

  const { openSearch } = useSearch();

  const profileRef = useRef(null);
  const prevScroll = useRef(0);
  const navigate = useNavigate();
  const dropdownCloseTimeout = useRef(null);

  const [openDropdown, setOpenDropdown] = useState(null);

  const [mobileExpanded, setMobileExpanded] = useState({});

  // helper functions
  const openDropdownLabel = (label) => {
    if (dropdownCloseTimeout.current) {
      clearTimeout(dropdownCloseTimeout.current);
      dropdownCloseTimeout.current = null;
    }
    setOpenDropdown(label);
  };

  const closeDropdownWithDelay = (delay = 180) => {
    if (dropdownCloseTimeout.current)
      clearTimeout(dropdownCloseTimeout.current);
    dropdownCloseTimeout.current = setTimeout(() => {
      setOpenDropdown(null);
      dropdownCloseTimeout.current = null;
    }, delay);
  };

  useEffect(() => {
    const onScroll = () => {
      const curr = window.scrollY;
      setHideNav(curr > prevScroll.current && curr > 50);
      prevScroll.current = curr;
    };
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("slrhUser");
      const storedUser = raw ? JSON.parse(raw) : null;
      if (storedUser) setUser(storedUser);
    } catch (e) {
      console.warn("Failed to parse slrhUser from localStorage", e);
      setUser(null);
    }
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const closeMenu = () => setIsOpen(false);
  const toggleMenu = () => setIsOpen((prev) => !prev);

  const handleLogout = () => {
    localStorage.removeItem("slrhUser");
    setUser(null);
    navigate("/login");
  };

  const getAvatarUrl = () => {
    if (!user) return null;
    return (
      user.profilePicture ||
      user.avatar ||
      user.photoUrl ||
      user.image ||
      user.picture ||
      null
    );
  };

  const AvatarButton = ({ small = false }) => {
    const avatarUrl = getAvatarUrl();
    const sizeClass = small ? "w-8 h-8" : "w-9 h-9";

    return (
      <div
        className="relative"
        ref={profileRef}
        onMouseEnter={() => window.innerWidth >= 768 && setProfileOpen(true)}
        onMouseLeave={() => window.innerWidth >= 768 && setProfileOpen(false)}
      >
        <button
          type="button"
          aria-haspopup="true"
          aria-expanded={profileOpen}
          onClick={() => setProfileOpen((s) => !s)}
          className="relative flex items-center"
        >
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={user?.fullName ?? "User avatar"}
              className={`${sizeClass} rounded-full object-cover border-2 border-white/20 shadow-sm`}
            />
          ) : (
            <div
              className={`${sizeClass} rounded-full bg-white/10 flex items-center justify-center border-2 border-white/10 text-white`}
            >
              <FiUser className={`${small ? "text-base" : "text-xl"}`} />
            </div>
          )}
        </button>

        {/* PROFILE DROPDOWN */}
        <div
          className={`absolute -right-0.5 -top-5 mt-12 md:mt-14 w-44 md:w-48 border-1 border-white/20 bg-neutral-900 text-white rounded-lg shadow-lg p-2 transform origin-top-right transition-all duration-200 z-50
          ${
            profileOpen
              ? "opacity-100 scale-100 pointer-events-auto"
              : "opacity-0 scale-95 pointer-events-none"
          }
        `}
          onMouseEnter={() => window.innerWidth >= 768 && setProfileOpen(true)}
          onMouseLeave={() => window.innerWidth >= 768 && setProfileOpen(false)}
        >
          <div className="py-2 px-2">
            <Link
              to="/user/profile"
              className="flex items-center gap-2 px-2 py-2 rounded hover:bg-white/10 transition"
              onClick={() => {
                setProfileOpen(false);
                closeMenu();
              }}
            >
              <FiUser />
              <span className="text-sm">Profile</span>
            </Link>

            <Link
              to="/user/security"
              className="flex items-center gap-2 px-2 py-2 rounded hover:bg-white/10 transition"
              onClick={() => {
                setProfileOpen(false);
                closeMenu();
              }}
            >
              <MdSecurity />
              <span className="text-sm">Security</span>
            </Link>

            <div className="border-t my-1" />

            <button
              onClick={() => {
                setProfileOpen(false);
                closeMenu();
                handleLogout();
              }}
              className="w-full flex items-center gap-2 px-2 py-2 mt-2 rounded hover:bg-white/10 border border-red-400 transition cursor-pointer text-left"
              type="button"
            >
              <FiLogOut />
              <span className="text-sm">Logout</span>
            </button>
          </div>
        </div>
      </div>
    );
  };

  const toggleMobileSubmenu = (label) => {
    setMobileExpanded((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  return (
    <nav
      className={`w-full font-roboto bg-neutral-800 text-white px-6 py-4 fixed top-0 left-0 z-50 transition-transform duration-300 ${
        hideNav ? "-translate-y-full" : "translate-y-0"
      }`}
    >
      <div className="flex items-center justify-between relative">
        {/* Logo */}
        <div className="w-10">
          <img src={logo} alt="SLRH Logo" />
        </div>

        {/* Desktop NavItems */}
        <div className="hidden md:flex flex-1 justify-center gap-8 text-sm z-10 items-center">
          {MENU.map((item) => {
            const Icon = item.icon;
            const hasChildren =
              Array.isArray(item.children) && item.children.length > 0;

            if (hasChildren) {
              return (
                <div
                  key={item.label}
                  className="relative group"
                  onMouseEnter={() => openDropdownLabel(item.label)}
                  onMouseLeave={() => closeDropdownWithDelay(180)}
                >
                  <button
                    type="button"
                    onClick={(e) => e.preventDefault()}
                    className="flex items-center gap-2 px-2 hover:text-[#00FFFC] cursor-default"
                    aria-haspopup="true"
                    aria-expanded={openDropdown === item.label}
                  >
                    {Icon && <Icon className="text-base" />}
                    <span className="text-sm">{item.label}</span>

                    <motion.span
                      initial={{ rotate: 0 }}
                      animate={{
                        rotate: openDropdown === item.label ? 180 : 0,
                      }}
                      transition={{ duration: 0.18 }}
                      className="ml-1"
                    >
                      <FiChevronDown />
                    </motion.span>
                  </button>

                  {/* Dropdown panel */}
                  <motion.div
                    key={item.label + "-dropdown"}
                    initial={{ opacity: 0, y: -6 }}
                    animate={
                      openDropdown === item.label
                        ? { opacity: 1, y: 0 }
                        : { opacity: 0, y: -6 }
                    }
                    transition={{ duration: 0.16 }}
                    className={`absolute top-full mt-0.5 left-0 min-w-[180px] bg-neutral-900 border border-white/10 rounded-md shadow-lg z-50 overflow-hidden ${
                      openDropdown === item.label
                        ? "pointer-events-auto"
                        : "pointer-events-none"
                    }`}
                  >
                    <div className="flex flex-col py-1">
                      {item.children.map((child) => (
                        <Link
                          key={child.to}
                          to={child.to}
                          className="flex items-center hover:text-[#00FFFC] gap-2 px-4 py-2 text-sm hover:bg-white/5 transition"
                          onClick={() => {
                            closeMenu();
                            setOpenDropdown(null);
                          }}
                        >
                          <span>{child.label} </span>
                        </Link>
                      ))}
                    </div>
                  </motion.div>
                </div>
              );
            }

            return (
              <NavLink key={item.label} to={item.to} end className="px-2 py-1">
                {({ isActive }) => (
                  <div className="relative group px-2 py-1 flex items-center gap-1 z-10">
                    {Icon && (
                      <Icon
                        className={`text-base ${
                          isActive ? "text-[#00FFFC]" : ""
                        }`}
                      />
                    )}
                    <span className={`${isActive ? "text-[#00FFFC]" : ""}`}>
                      {item.label}
                    </span>
                    <span
                      className={`absolute left-0 -bottom-1 h-[2px] bg-[#00FFFC] rounded-lg transition-all duration-300 ${
                        isActive ? "w-full" : "w-0 group-hover:w-full"
                      }`}
                    />
                  </div>
                )}
              </NavLink>
            );
          })}
        </div>

        {/* Desktop Search & Auth */}
        <div className="hidden md:flex items-center gap-4 relative z-10">
          <button
            onClick={openSearch}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors group"
            aria-label="Open search"
          >
            <FiSearch className="text-xl group-hover:scale-110 transition-transform" />
          </button>

          {/* Auth Buttons, Avatar, Dropdown */}
          {!user ? (
            <>
              <button
                className="px-3 py-1 border border-white rounded hover:bg-white hover:text-black transition"
                onClick={() => navigate("/login")}
              >
                Sign In
              </button>
              <button
                className="px-3 py-1 bg-[#00FFFC] text-black rounded hover:bg-[#00E8E0] transition"
                onClick={() => navigate("/register")}
              >
                Sign Up
              </button>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <div className="hidden lg:block text-sm text-white/80 pr-2">
                {user?.fullName ? `Hi, ${user.fullName.split(" ")[0]}` : ""}
              </div>
              <div className="relative">
                <AvatarButton />
              </div>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={toggleMenu}
          className="md:hidden text-xl p-2 cursor-pointer focus:outline-none z-10"
          aria-label="Toggle mobile menu"
        >
          {isOpen ? <FiX /> : <FiMenu />}
        </button>
      </div>

      {/* Mobile Menu */}
      <div
        className={`md:hidden absolute left-0 top-full w-full bg-neutral-800 transition-all duration-300 z-40 ${
          isOpen
            ? "translate-y-0 opacity-100 pointer-events-auto py-4"
            : "-translate-y-2 opacity-0 pointer-events-none"
        }`}
      >
        <div className="flex flex-col items-center gap-4 px-4">
          {MENU.map((item) => {
            const Icon = item.icon;
            const hasChildren =
              Array.isArray(item.children) && item.children.length > 0;

            if (hasChildren) {
              return (
                <div key={item.label} className="w-full">
                  <button
                    onClick={() => toggleMobileSubmenu(item.label)}
                    className="flex items-center gap-2 m-auto cursor-pointer px-4 py-2 rounded-lg transition"
                  >
                    <div className="flex items-center gap-2">
                      {Icon && <Icon />}
                      <span>{item.label}</span>
                    </div>

                    <motion.span
                      animate={{
                        rotate: mobileExpanded[item.label] ? 180 : 0,
                      }}
                      transition={{ duration: 0.18 }}
                    >
                      <FiChevronDown />
                    </motion.span>
                  </button>

                  {mobileExpanded[item.label] && (
                    <div className="mt-2 text-center overflow-hidden">
                      {item.children.map((child) => (
                        <Link
                          key={child.to}
                          to={child.to}
                          className="block px-4 ml-50 mr-50 rounded-lg py-2 hover:bg-white/5 text-white hover:text-[#00FFFC] transition"
                          onClick={() => {
                            closeMenu();
                            setMobileExpanded({});
                          }}
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            }

            return (
              <NavLink key={item.label} to={item.to} end className="px-2 py-1">
                {({ isActive }) => (
                  <div className="relative group px-2 py-1 flex items-center gap-1 z-10">
                    {Icon && (
                      <Icon
                        className={`text-base ${
                          isActive ? "text-[#00FFFC]" : ""
                        }`}
                      />
                    )}
                    <span className={`${isActive ? "text-[#00FFFC]" : ""}`}>
                      {item.label}
                    </span>
                    <span
                      className={`absolute left-0 -bottom-1 h-[2px] bg-[#00FFFC] rounded-lg transition-all duration-300 ${
                        isActive ? "w-full" : "w-0 group-hover:w-full"
                      }`}
                    />
                  </div>
                )}
              </NavLink>
            );
          })}
          <button
            onClick={() => {
              openSearch();
              closeMenu();
            }}
            className="flex items-center gap-2 px-4 py-2 bg-[#00FFFC]/10 rounded-lg hover:bg-[#00FFFC]/20 transition-colors"
          >
            <FiSearch />
            <span>Search</span>
          </button>

          {/* Mobile user row */}
          {user ? (
            <div className="w-full flex items-center justify-between gap-3 px-2 py-2 bg-[#00FFFC]/10 rounded-lg">
              <div className="flex items-center gap-3">
                {getAvatarUrl() ? (
                  <img
                    src={getAvatarUrl()}
                    alt={user?.fullName ?? "avatar"}
                    className="w-10 h-10 rounded-full object-cover border"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                    <FiUser />
                  </div>
                )}
                <div className="text-sm">{user?.fullName ?? ""}</div>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 border-r pr-2">
                  <Link
                    to="/user/profile"
                    onClick={() => {
                      closeMenu();
                      setProfileOpen(false);
                    }}
                    className="px-3 py-1 rounded hover:bg-white/10 transition"
                  >
                    <User className="w-5 h-5" />
                  </Link>
                  <Link
                    to="/user/security"
                    onClick={() => {
                      closeMenu();
                      setProfileOpen(false);
                    }}
                    className="px-3 py-1 rounded hover:bg-white/10 transition"
                  >
                    <MdSecurity className="w-5 h-5" />
                  </Link>
                </div>
                <button
                  onClick={() => {
                    closeMenu();
                    handleLogout();
                  }}
                  className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 transition"
                >
                  Logout
                </button>
              </div>
            </div>
          ) : (
            <div className="flex gap-2 mt-2">
              <button
                className="px-3 py-1 border border-white rounded hover:bg-white hover:text-black transition"
                onClick={() => {
                  closeMenu();
                  navigate("/login");
                }}
              >
                Sign In
              </button>
              <button
                className="px-3 py-1 bg-[#00FFFC] text-black rounded hover:bg-[#00E8E0] transition"
                onClick={() => {
                  closeMenu();
                  navigate("/register");
                }}
              >
                Sign Up
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default NavBar;
