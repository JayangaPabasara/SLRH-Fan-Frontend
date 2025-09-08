import React, { useState, useContext, useEffect } from "react";
import { AuthContext } from "../../context/AuthContext";
import {
  FiUser,
  FiMail,
  FiLock,
  FiPhone,
  FiHome,
  FiMapPin,
} from "react-icons/fi";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "./FormStyles.css";

const Registration = () => {
  const { register, loading } = useContext(AuthContext);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    phoneNumber: "",
    addressLineOne: "",
    addressLineTwo: "",
    city: "",
    zipCode: "",
  });
  const [confirmPassword, setConfirmPassword] = useState("");
  const [strengthCount, setStrengthCount] = useState(0);
  const [mounted, setMounted] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const evaluatePassword = (pw) => {
    let count = 0;
    if (!pw || pw.length === 0) return 0;
    if (pw.length >= 8) count++;
    if (/[A-Z]/.test(pw)) count++;
    if (/[a-z]/.test(pw)) count++;
    if (/\d/.test(pw)) count++;
    if (/[^A-Za-z0-9]/.test(pw)) count++;
    return count;
  };

  useEffect(() => {
    setStrengthCount(evaluatePassword(formData.password));
  }, [formData.password]);

  const barsToShow = () => {
    if (strengthCount >= 5) return 3;
    if (strengthCount === 4) return 2;
    if (strengthCount >= 2) return 1;
    return 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    if (strengthCount < 5) {
      toast.error(
        "Password must be at least 8 characters and include uppercase, lowercase, number and special character."
      );
      return;
    }

    try {
      const payload = { ...formData, confirmPassword };
      const res = await register(payload);
      if (res && res.message) {
        navigate("/login", {
          state: {
            email: formData.email,
            password: formData.password,
            message: res.message,
          },
        });
      } else {
        navigate("/login", {
          state: { email: formData.email, password: formData.password },
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const renderBar = (index) => {
    const filled = index <= barsToShow();
    const strengthLevel = barsToShow();

    let bgColor = "bg-slate-600";
    let glowColor = "";

    if (filled) {
      if (strengthLevel === 1) {
        bgColor = "bg-red-500";
        glowColor = "shadow-red-500/50";
      } else if (strengthLevel === 2) {
        bgColor = "bg-yellow-500";
        glowColor = "shadow-yellow-500/50";
      } else if (strengthLevel === 3) {
        bgColor = "bg-green-500";
        glowColor = "shadow-green-500/50";
      }
    }

    return (
      <div
        key={index}
        className={`h-2 flex-1 rounded-full transition-all duration-500 ease-out transform ${
          filled
            ? `${bgColor} scale-y-125 shadow-lg ${glowColor}`
            : "bg-slate-600/30 scale-y-100"
        }`}
      />
    );
  };

  const getStrengthText = () => {
    if (strengthCount >= 5) return { text: "Strong", color: "text-green-400" };
    if (strengthCount >= 4) return { text: "Medium", color: "text-yellow-400" };
    if (strengthCount >= 2) return { text: "Weak", color: "text-red-400" };
    return { text: "Very Weak", color: "text-red-500" };
  };

  const strengthInfo = getStrengthText();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4 overflow-hidden">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse animation-delay-2000"></div>
        <div className="absolute top-40 left-1/3 w-60 h-60 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse animation-delay-4000"></div>
      </div>

      {/* Main registration card */}
      <div
        className={`relative max-w-lg w-full transform transition-all duration-1000 ease-out ${
          mounted
            ? "translate-y-0 opacity-100 scale-100"
            : "translate-y-8 opacity-0 scale-95"
        }`}
      >
        <div className="relative p-1 rounded-2xl bg-gradient-to-r from-transparent via-purple-500/50 to-transparent animate-shine-border group">
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-pink-500/20 blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

          {/* Main card */}
          <div className="relative bg-slate-800/90 backdrop-blur-xl shadow-2xl rounded-2xl p-8 border border-slate-700/50 transform transition-all duration-300 hover:shadow-purple-500/25 hover:shadow-2xl">
            <div className="absolute inset-0 overflow-hidden rounded-2xl pointer-events-none">
              <div className="absolute top-1/4 left-1/4 w-1 h-1 bg-purple-400 rounded-full animate-float"></div>
              <div className="absolute top-3/4 right-1/4 w-1 h-1 bg-blue-400 rounded-full animate-float animation-delay-1000"></div>
              <div className="absolute bottom-1/4 left-3/4 w-1 h-1 bg-pink-400 rounded-full animate-float animation-delay-2000"></div>
            </div>

            {/* Title */}
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold bg-gradient-to-r from-white via-purple-200 to-white bg-clip-text text-black rounded-full animate-text-shimmer">
                Create Account
              </h2>
              <p className="text-slate-400 mt-2 opacity-0 animate-fade-in-up animation-delay-200">
                Join us today and start your journey
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Full Name field */}
              <div
                className={`relative transform transition-all duration-300 ${
                  mounted
                    ? "translate-x-0 opacity-100"
                    : "-translate-x-4 opacity-0"
                } animation-delay-400`}
              >
                <div className="relative group">
                  <FiUser className="absolute top-4 left-4 text-slate-400 transition-colors duration-200 group-focus-within:text-purple-400 z-10" />
                  <input
                    type="text"
                    placeholder="Full Name"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    className="w-full pl-12 pr-4 py-4 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 hover:bg-slate-700/70 backdrop-blur-sm"
                    required
                  />
                  <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-purple-500/0 via-purple-500/5 to-purple-500/0 opacity-0 group-focus-within:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
                </div>
              </div>

              {/* Email field */}
              <div
                className={`relative transform transition-all duration-300 ${
                  mounted
                    ? "translate-x-0 opacity-100"
                    : "-translate-x-4 opacity-0"
                } animation-delay-500`}
              >
                <div className="relative group">
                  <FiMail className="absolute top-4 left-4 text-slate-400 transition-colors duration-200 group-focus-within:text-purple-400 z-10" />
                  <input
                    type="email"
                    placeholder="Email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full pl-12 pr-4 py-4 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 hover:bg-slate-700/70 backdrop-blur-sm"
                    required
                  />
                  <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-purple-500/0 via-purple-500/5 to-purple-500/0 opacity-0 group-focus-within:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
                </div>
              </div>

              {/* Password field */}
              <div
                className={`relative transform transition-all duration-300 ${
                  mounted
                    ? "translate-x-0 opacity-100"
                    : "-translate-x-4 opacity-0"
                } animation-delay-600`}
              >
                <div className="relative group">
                  <FiLock className="absolute top-4 left-4 text-slate-400 transition-colors duration-200 group-focus-within:text-purple-400 z-10" />
                  <input
                    type="password"
                    placeholder="Password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full pl-12 pr-4 py-4 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 hover:bg-slate-700/70 backdrop-blur-sm"
                    required
                  />
                  <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-purple-500/0 via-purple-500/5 to-purple-500/0 opacity-0 group-focus-within:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
                </div>
              </div>

              {/* Password strength indicator */}
              {formData.password && (
                <div
                  className={`transform transition-all duration-300 ${
                    mounted
                      ? "translate-y-0 opacity-100"
                      : "translate-y-2 opacity-0"
                  } animation-delay-700`}
                >
                  <div className="bg-slate-700/30 rounded-lg p-4 border border-slate-600/50 backdrop-blur-sm">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="flex gap-2 flex-1">
                        {[1, 2, 3].map((i) => renderBar(i))}
                      </div>
                      <div
                        className={`text-sm font-medium ${strengthInfo.color} min-w-20 text-right`}
                      >
                        {strengthInfo.text}
                      </div>
                    </div>
                    <div className="text-xs text-slate-400">
                      Minimum 8 chars, 1 uppercase, 1 lowercase, 1 number, 1
                      special character
                    </div>
                  </div>
                </div>
              )}

              {/* Confirm Password field */}
              <div
                className={`relative transform transition-all duration-300 ${
                  mounted
                    ? "translate-x-0 opacity-100"
                    : "-translate-x-4 opacity-0"
                } animation-delay-800`}
              >
                <div className="relative group">
                  <FiLock className="absolute top-4 left-4 text-slate-400 transition-colors duration-200 group-focus-within:text-purple-400 z-10" />
                  <input
                    type="password"
                    placeholder="Confirm Password"
                    name="confirmPassword"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 hover:bg-slate-700/70 backdrop-blur-sm"
                    required
                  />
                  <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-purple-500/0 via-purple-500/5 to-purple-500/0 opacity-0 group-focus-within:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
                </div>
                {confirmPassword.length > 0 &&
                  confirmPassword !== formData.password && (
                    <div className="text-sm text-red-400 mt-2 animate-fade-in-up">
                      Passwords do not match
                    </div>
                  )}
              </div>

              {/* Phone Number field */}
              <div
                className={`relative transform transition-all duration-300 ${
                  mounted
                    ? "translate-x-0 opacity-100"
                    : "-translate-x-4 opacity-0"
                } animation-delay-900`}
              >
                <div className="relative group">
                  <FiPhone className="absolute top-4 left-4 text-slate-400 transition-colors duration-200 group-focus-within:text-purple-400 z-10" />
                  <input
                    type="text"
                    placeholder="Phone Number"
                    name="phoneNumber"
                    value={formData.phoneNumber}
                    onChange={handleChange}
                    className="w-full pl-12 pr-4 py-4 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 hover:bg-slate-700/70 backdrop-blur-sm"
                    required
                  />
                  <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-purple-500/0 via-purple-500/5 to-purple-500/0 opacity-0 group-focus-within:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
                </div>
              </div>

              {/* Address Line 1 field */}
              <div
                className={`relative transform transition-all duration-300 ${
                  mounted
                    ? "translate-x-0 opacity-100"
                    : "-translate-x-4 opacity-0"
                } animation-delay-1000`}
              >
                <div className="relative group">
                  <FiHome className="absolute top-4 left-4 text-slate-400 transition-colors duration-200 group-focus-within:text-purple-400 z-10" />
                  <input
                    type="text"
                    placeholder="Address Line 1"
                    name="addressLineOne"
                    value={formData.addressLineOne}
                    onChange={handleChange}
                    className="w-full pl-12 pr-4 py-4 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 hover:bg-slate-700/70 backdrop-blur-sm"
                    required
                  />
                  <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-purple-500/0 via-purple-500/5 to-purple-500/0 opacity-0 group-focus-within:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
                </div>
              </div>

              {/* Address Line 2 field */}
              <div
                className={`relative transform transition-all duration-300 ${
                  mounted
                    ? "translate-x-0 opacity-100"
                    : "-translate-x-4 opacity-0"
                } animation-delay-1100`}
              >
                <div className="relative group">
                  <FiHome className="absolute top-4 left-4 text-slate-400 transition-colors duration-200 group-focus-within:text-purple-400 z-10" />
                  <input
                    type="text"
                    placeholder="Address Line 2"
                    name="addressLineTwo"
                    value={formData.addressLineTwo}
                    onChange={handleChange}
                    className="w-full pl-12 pr-4 py-4 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 hover:bg-slate-700/70 backdrop-blur-sm"
                    required
                  />
                  <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-purple-500/0 via-purple-500/5 to-purple-500/0 opacity-0 group-focus-within:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
                </div>
              </div>

              {/* City and Zip Code fields */}
              <div
                className={`flex gap-4 transform transition-all duration-300 ${
                  mounted
                    ? "translate-x-0 opacity-100"
                    : "-translate-x-4 opacity-0"
                } animation-delay-1200`}
              >
                <div className="relative flex-1 group">
                  <FiMapPin className="absolute top-4 left-4 text-slate-400 transition-colors duration-200 group-focus-within:text-purple-400 z-10" />
                  <input
                    type="text"
                    placeholder="City"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    className="w-full pl-12 pr-4 py-4 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 hover:bg-slate-700/70 backdrop-blur-sm"
                    required
                  />
                  <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-purple-500/0 via-purple-500/5 to-purple-500/0 opacity-0 group-focus-within:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
                </div>
                <div className="relative flex-1 group">
                  <FiMapPin className="absolute top-4 left-4 text-slate-400 transition-colors duration-200 group-focus-within:text-purple-400 z-10" />
                  <input
                    type="text"
                    placeholder="Zip Code"
                    name="zipCode"
                    value={formData.zipCode}
                    onChange={handleChange}
                    className="w-full pl-12 pr-4 py-4 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 hover:bg-slate-700/70 backdrop-blur-sm"
                    required
                  />
                  <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-purple-500/0 via-purple-500/5 to-purple-500/0 opacity-0 group-focus-within:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
                </div>
              </div>

              {/* Submit button */}
              <div
                className={`transform transition-all duration-300 ${
                  mounted
                    ? "translate-y-0 opacity-100"
                    : "translate-y-4 opacity-0"
                } animation-delay-1300`}
              >
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full relative overflow-hidden bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold py-4 rounded-xl transition-all duration-300 transform hover:scale-105 hover:shadow-lg hover:shadow-purple-500/25 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none group"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                  <span className="relative z-10">
                    {loading ? (
                      <div className="flex items-center justify-center gap-2">
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        Registering...
                      </div>
                    ) : (
                      "Create Account"
                    )}
                  </span>
                </button>
              </div>

              {/* Login link */}
              <div
                className={`text-center transform transition-all duration-300 ${
                  mounted
                    ? "translate-y-0 opacity-100"
                    : "translate-y-4 opacity-0"
                } animation-delay-1400`}
              >
                <p className="text-slate-400">
                  Already have an account?{" "}
                  <Link
                    to="/login"
                    className="text-purple-400 font-semibold hover:text-purple-300 transition-colors duration-200 relative group"
                  >
                    Sign In
                    <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-purple-400 to-blue-400 group-hover:w-full transition-all duration-300"></span>
                  </Link>
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Registration;
