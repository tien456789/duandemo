import Sreach, { MobileSearchModal } from "./header/Sreach";
// import { ThemeToggle } from "./ThemeToggle";
import useAuth from "../hooks/useAuth";
import {
  AdsIcon,
  ChatIcon,
  NotificationIcon,
  OverflowHorizontalIcon,
  AddSquareIcon,
  SearchIcon,
} from "../assets/icon/HeaderIcon";
import ModalProfile from "./header/ModalProfile";
import ModalAuth from "./auth/ModalAuth";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import RedditIcon from "../assets/icon/Logo";
import { useNavigate } from "react-router-dom";

interface AppHeaderProps {
  title?: string;
  showBack?: boolean;
  onMenuClick?: () => void;
  showMenuButton?: boolean;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  onMenuClick,
  showMenuButton = false,
}) => {
  const { isLoggedIn } = useAuth();
  console.log(isLoggedIn);
  const [isOpenModalProfile, setIsOpenModalProfile] = useState(false);
  const profileRef = useRef<HTMLDivElement | null>(null);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const navigate = useNavigate();
  const handleOpenModalProfile = () => {
    setIsOpenModalProfile(true);
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    // Add a small delay for smooth transition
    setTimeout(() => {
      window.location.reload();
    }, 500);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!isOpenModalProfile) return;
      const target = event.target as Node;
      if (profileRef.current && !profileRef.current.contains(target)) {
        setIsOpenModalProfile(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpenModalProfile]);
  return (
    <motion.header
      className="bg-layout border-b border-layout"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
    >
      <div className="flex items-center justify-between xl:px-4 py-3">
        {/* Left side */}
        <div className="flex items-center gap-3 h-full">
          <div className="flex items-center space-x-3">
            {showMenuButton && (
              <button
                onClick={onMenuClick}
                className="p-2 hover:bg-tab-hover rounded-lg transition-colors duration-200"
              >
                <span className="text-lg text-primary">☰</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <img
              src="https://dka575ofm4ao0.cloudfront.net/pages-transactional_logos/retina/8612/Reddit_Lockup_3x-19c80010-89b1-4474-b437-a33e29130a9f.png"
              className="w-[120px] xl:block hidden"
            />
            <RedditIcon className=" xl:hidden block" />
          </div>
        </div>

        {/* Center - Search (PC only) */}
        <div className="flex-1 text-center justify-center xl:flex hidden">
          <Sreach />
        </div>
        <AnimatePresence mode="wait">
          {isLoggedIn ? (
            <motion.div
              key="logged-in"
              className="h-full flex"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
            >
              {/* Mobile search icon (shown on mobile even when logged in) */}
              <motion.button
                className="h-10 min-w-[40px] px-2 text-icon bg-btn-hover-icon rounded-full xl:hidden"
                onClick={() => setMobileSearchOpen(true)}
                aria-label="Open search"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                transition={{ duration: 0.1 }}
              >
                <SearchIcon />
              </motion.button>
              <motion.button
                className="h-10 xl:block hidden min-w-[40px] px-2 text-icon bg-btn-hover-icon rounded-full"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                transition={{ duration: 0.1 }}
              >
                <AdsIcon />
              </motion.button>
              <motion.button
                className="h-10 xl:block hidden min-w-[40px] px-2 text-icon bg-btn-hover-icon rounded-full"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                transition={{ duration: 0.1 }}
              >
                <ChatIcon />
              </motion.button>
              <motion.button
                onClick={() => navigate("/add-post")}
                className="flex items-center gap-2 h-10 min-w-[40px] px-2 text-icon bg-btn-hover-icon rounded-full"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                transition={{ duration: 0.1 }}
              >
                <AddSquareIcon />
                <span className="font-semibold xl:block hidden">Create</span>
              </motion.button>
              <motion.button
                onClick={() => navigate("/notifications")}
                className="h-10 min-w-[40px] relative px-2 text-icon bg-btn-hover-icon rounded-full"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                transition={{ duration: 0.1 }}
              >
                <NotificationIcon />
                <motion.span
                  className="absolute top-0 right-0 bg-[#d93900] text-white rounded-full w-4 h-4 text-[10px]"
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  1
                </motion.span>
              </motion.button>
              <div ref={profileRef} className="relative">
                <motion.button
                  className="w h-10 min-w-[40px] px-2 text-icon relative rounded-full"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ duration: 0.1 }}
                >
                  <img
                    src="https://www.redditstatic.com/avatars/defaults/v2/avatar_default_0.png"
                    className="w-[40px] rounded-full"
                    onClick={handleOpenModalProfile}
                  />
                  <motion.span
                    className="w-2 h-2 rounded-full absolute bottom-0 left-3 border border-white bg-[#01a816]"
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  ></motion.span>
                </motion.button>
                <AnimatePresence>
                  {isOpenModalProfile && <ModalProfile />}
                </AnimatePresence>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="logged-out"
              className="flex items-center gap-2 px-2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
            >
              <motion.button
                onClick={() => setAuthOpen(true)}
                className="min-w-[100px] h-[45px] text-[14px] font-semibold px-2 rounded-full bg-[#d93900] text-white"
                whileHover={{ scale: 1.05, backgroundColor: "#c23200" }}
                whileTap={{ scale: 0.95 }}
                transition={{ duration: 0.1 }}
              >
                Đăng nhập
              </motion.button>
              <motion.button
                className="h-10 min-w-[40px] px-2 text-icon bg-btn-hover-icon rounded-full"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                transition={{ duration: 0.1 }}
              >
                <OverflowHorizontalIcon />
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
        {/* Right side
        <div className="flex items-center">
          <ThemeToggle />
        </div> */}
      </div>
      {/* Mobile full-screen search modal */}
      <MobileSearchModal
        open={mobileSearchOpen}
        onClose={() => setMobileSearchOpen(false)}
      />
      <ModalAuth
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onLoginSuccess={() => {
          setAuthOpen(false);
          // Add smooth transition before reload
          setTimeout(() => {
            window.location.reload();
          }, 300);
        }}
      />
    </motion.header>
  );
};
