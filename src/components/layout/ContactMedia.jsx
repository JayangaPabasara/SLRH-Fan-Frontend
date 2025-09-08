import React from "react";
import { motion } from "framer-motion";
import { SiFacebook, SiInstagram, SiLinkedin, SiYoutube } from "react-icons/si";
import { FaTwitter } from "react-icons/fa";

const socials = [
  {
    name: "Facebook",
    icon: <SiFacebook />,
    color: "from-blue-500 to-blue-700",
    href: "#",
  },
  {
    name: "Instagram",
    icon: <SiInstagram />,
    color: "from-pink-500 to-purple-600",
    href: "#",
  },
  {
    name: "YouTube",
    icon: <SiYoutube />,
    color: "from-red-500 to-red-700",
    href: "#",
  },
  {
    name: "Twitter",
    icon: <FaTwitter />,
    color: "from-sky-400 to-sky-600",
    href: "#",
  },
  {
    name: "LinkedIn",
    icon: <SiLinkedin />,
    color: "from-blue-600 to-cyan-600",
    href: "#",
  },
];

const ContactMedia = () => {
  return (
    <motion.div
      className="p-6 sm:p-10 bg-neutral-800/60 border-t border-b mt-8 mb-8 border-white/20 shadow-lg relative overflow-hidden text-white"
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      viewport={{ once: true }}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-cyan-500/5 pointer-events-none" />

      <div className="relative z-10 text-center max-w-2xl mx-auto">
        <motion.h3
          className="text-2xl sm:text-3xl font-extrabold font-bebas tracking-wider mb-3"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          Catch the Pulse of Sri Lanka’s Racing
        </motion.h3>

        <motion.p
          className="text-gray-300 font-montserrat mb-4 sm:mb-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          Stay updated with the latest tweets, fan reactions, behind-the-scenes
          content, and event highlights.
        </motion.p>

        <motion.h4
          className="text-lg font-semibold font-roboto text-[#00FFFC] mb-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          Follow us on social media
        </motion.h4>

        {/* Social Icons */}
        <div className="flex flex-wrap justify-center gap-4 sm:gap-6">
          {socials.map((s, index) => (
            <motion.a
              key={s.name}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center rounded-xl bg-gradient-to-br ${s.color} text-white shadow-md`}
              whileHover={{
                scale: 1.2,
                transition: { type: "spring", stiffness: 300, damping: 15 },
              }}
              whileTap={{ scale: 0.95 }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: 0.7 + index * 0.1,
                duration: 0.4,
                ease: "easeOut",
              }}
            >
              <span className="text-xl sm:text-2xl">{s.icon}</span>
            </motion.a>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

export default ContactMedia;
