// src/components/header/ModalProfile.tsx
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  AvatarStyleIcon,
  LogoutIcon,
  SettingsIcon,
} from "../../assets/icon/ModalProfile";
import { ThemeToggle } from "../ThemeToggle";
import useAuth from "../../hooks/useAuth";
// import { logout } from "../../api/auth";
function ModalProfile() {
  const { logout } = useAuth();

  const handleLogout = () => {
    // Add smooth logout animation
    setTimeout(() => {
      logout();
    }, 200);
  };

  return (
    <motion.div
      className="absolute top-[53px] left-[-190px] w-[260px] min-h-[100px] bg-layout rounded-lg shadow-lg py-1 z-20"
      initial={{ opacity: 0, y: -20, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -20, scale: 0.9 }}
      transition={{
        duration: 0.3,
        ease: [0.25, 0.46, 0.45, 0.94],
        type: "spring",
        stiffness: 300,
        damping: 30,
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.2 }}
      >
        <Link
          to={"/profile"}
          className="flex items-center w-full gap-2 px-[16px] py-[8px] hover:bg-tab-hover h-[48px] transition-colors duration-200"
        >
          <img
            src="https://www.redditstatic.com/shreddit/assets/snoovatar-back-64x64px.png"
            className="w-[31px] rounded-full"
          />
          <span className="text-[15px] text-sidebar font-[450]">
            View Profile
          </span>
        </Link>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.2 }}
      >
        <Link
          to={"/"}
          className="flex items-center w-full gap-2 px-[16px] py-[8px] hover:bg-tab-hover h-[48px] transition-colors duration-200"
        >
          <div className="w-[31px] flex items-center justify-center">
            <AvatarStyleIcon />
          </div>
          <span className="text-[15px] text-sidebar font-[450]">
            Edit Avatar
          </span>
        </Link>
      </motion.div>

      <motion.div
        className="flex items-center w-full justify-between px-[16px] py-[8px] hover:bg-tab-hover h-[48px] transition-colors duration-200"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.2 }}
      >
        <div className="flex items-center gap-2">
          <div className="w-[31px] flex items-center justify-center">
            <svg
              aria-hidden="true"
              fill="currentColor"
              height="20"
              width="20"
              viewBox="0 0 20 20"
              xmlns="http://www.w3.org/2000/svg"
              className="text-sidebar"
            >
              <path d="M10 6.5a3.5 3.5 0 100 7 3.5 3.5 0 000-7zM9 1h2v3H9V1zm0 15h2v3H9v-3zM1 9h3v2H1V9zm15 0h3v2h-3V9zM3.636 3.636l1.414 1.414L3.05 7.05 1.636 5.636 3.636 3.636zM16.95 12.95l1.414 1.414-2 2-1.414-1.414 2-2zM12.95 3.636l2-2 1.414 1.414-2 2L12.95 3.636zM3.05 12.95l1.414-1.414 2 2-1.414 1.414-2-2z" />
            </svg>
          </div>
          <span className="text-[15px] text-sidebar font-[450]">Dark Mode</span>
        </div>
        <ThemeToggle />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25, duration: 0.2 }}
      >
        <Link
          to={"/"}
          onClick={handleLogout}
          className="flex items-center w-full gap-2 px-[16px] py-[8px] hover:bg-tab-hover h-[48px] transition-colors duration-200"
        >
          <div className="w-[31px] flex items-center justify-center">
            <LogoutIcon />
          </div>
          <span className="text-[15px] text-sidebar font-[450]">Logout</span>
        </Link>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.2 }}
      >
        <Link
          to={"/"}
          className="flex items-center w-full gap-2 px-[16px] py-[8px] hover:bg-tab-hover h-[54px] border-t border-layout transition-colors duration-200"
        >
          <div className="w-[31px] flex items-center justify-center">
            <SettingsIcon />
          </div>
          <span className="text-[15px] text-sidebar font-[450]">Settings</span>
        </Link>
      </motion.div>
    </motion.div>
  );
}

export default ModalProfile;
