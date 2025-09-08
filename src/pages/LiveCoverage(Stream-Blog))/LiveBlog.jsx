import React, { useEffect, useState } from "react";
import { useParams, useLocation } from "react-router-dom";
import api from "../../utils/api";
import NavBar from "../../components/layout/NavBar";
import Footer from "../../components/layout/Footer";
import { MessageSquare, X } from "lucide-react";
import { BsLayoutSidebar } from "react-icons/bs";

const LiveBlog = () => {
  const { id } = useParams();
  const location = useLocation();
  const [blog, setBlog] = useState(location.state?.blog || null);
  const [chatVisible, setChatVisible] = useState(true);
  const [chatPosition, setChatPosition] = useState("right");

  // Fetch blog
  useEffect(() => {
    const fetchBlog = async () => {
      if (!blog) {
        try {
          const res = await api.get(`/live-coverage/fetch/public/blog/${id}`);
          setBlog(res.data.data);
        } catch (error) {
          console.error("Error fetching blog:", error);
        }
      }
    };
    fetchBlog();
  }, [id, blog]);

  // Extract YouTube Video ID
  const extractYouTubeId = (url) => {
    try {
      const urlObj = new URL(url);
      if (url.includes("/embed/")) {
        return url.split("/embed/")[1].split("?")[0];
      } else if (urlObj.hostname.includes("youtube.com")) {
        return urlObj.searchParams.get("v");
      } else if (urlObj.hostname.includes("youtu.be")) {
        return urlObj.pathname.slice(1);
      }
      return null;
    } catch (err) {
      return null;
    }
  };

  if (!blog) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-neutral-900 text-white">
        <p>Loading live blog...</p>
      </div>
    );
  }

  const videoId = extractYouTubeId(blog.urlOrVideoId);

  return (
    <>
      <NavBar />
      <div className="w-full mt-18 min-h-screen bg-neutral-900 text-white px-4 py-6">
        {/* Blog Title */}
        <h2 className="text-3xl font-bold text-center mb-6 font-bebas tracking-wider">
          {blog.title}
        </h2>
        <p className="text-center text-gray-400 mb-6 font-montserrat max-w-2xl mx-auto">
          {blog.description}
        </p>

        {/* Controls */}
        <div className="flex items-center justify-center gap-4 mb-6">
          <button
            onClick={() => setChatVisible((prev) => !prev)}
            className="px-4 py-2 rounded-lg bg-yellow-600 text-black font-semibold flex items-center gap-2 hover:bg-yellow-500"
          >
            {chatVisible ? (
              <>
                <X className="w-4 h-4" /> Hide Chat
              </>
            ) : (
              <>
                <MessageSquare className="w-4 h-4" /> Show Chat
              </>
            )}
          </button>

          <button
            onClick={() =>
              setChatPosition((prev) => (prev === "right" ? "left" : "right"))
            }
            disabled={!chatVisible}
            className={`px-4 py-2 rounded-lg font-semibold flex items-center gap-2 ${
              chatVisible
                ? "bg-blue-600 hover:bg-blue-500"
                : "bg-gray-600 cursor-not-allowed"
            }`}
          >
            <BsLayoutSidebar className="w-4 h-4" />
            Move Chat {chatPosition === "right" ? "Left" : "Right"}
          </button>
        </div>

        {/* Video + Chat */}
        <div
          className={`flex flex-col lg:flex-row gap-6 ${
            chatPosition === "left" ? "lg:flex-row-reverse" : ""
          }`}
        >
          {/* Video */}
          <div className="flex-1">
            <iframe
              src={`https://www.youtube.com/embed/${videoId}`}
              title={blog.title}
              className="w-full aspect-video rounded-xl shadow-lg border border-white/20"
              allowFullScreen
            ></iframe>
          </div>

          {/* Chat */}
          {chatVisible && videoId && blog.isLive && (
            <div className="w-full lg:w-1/3 bg-white/5 backdrop-blur-md rounded-xl shadow-lg flex flex-col h-[500px]">
              <div className="p-4 border-b border-white/10 flex items-center justify-between">
                <h3 className="text-lg font-semibold font-bebas tracking-wide">
                  Live Chat
                </h3>
              </div>
              <iframe
                src={`https://www.youtube.com/live_chat?v=${videoId}&embed_domain=${embedDomain}`}
                title="YouTube Live Chat"
                className="w-full flex-1 rounded-b-xl"
                frameBorder="0"
              ></iframe>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </>
  );
};

export default LiveBlog;
