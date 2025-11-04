import { useState, useEffect, useRef } from "react";
import Post from "../components/History/Post";
import CommentHistory from "../components/History/Comment";
import Saved from "../components/History/Saved";
import HistoryPost from "../components/History/HistoryPost";
import Vote from "../components/History/Vote";
import { ShareNewOutlineIcon } from "../assets/icon/Interact";
import {
  getUserProfile,
  IUserProfile,
  uploadFile,
  updateAvatar,
  updateBanner,
} from "../api/profile";
import { getUserId } from "../utils/jwt";

function Profile() {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [profile, setProfile] = useState<IUserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // Đóng khi click ra ngoài
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Fetch profile data
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        // For now, using a placeholder username
        // TODO: You need to either:
        // 1. Store username in local storage after login
        // 2. Fetch current user from a /users/me endpoint
        // 3. Decode userId from JWT and fetch user data
        const userId = getUserId();
        if (!userId) {
          setLoading(false);
          return;
        }
        // Note: We need the username to fetch profile.
        // This is a temporary solution - you should get username from login response or from local storage
        const storedUsername = localStorage.getItem("username");
        if (storedUsername) {
          const response = await getUserProfile(storedUsername);
          console.log("Profile data:", response.data);
          console.log("Avatar URL:", response.data.avatar);
          setProfile(response.data);
        } else {
          console.error("Username not found");
        }
      } catch (error) {
        console.error("Failed to fetch profile:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const uploadResponse = await uploadFile(file);
      if (uploadResponse.success) {
        // Backend now returns full URL, so we can use it directly
        const avatarUrl = uploadResponse.data.url;
        await updateAvatar({ avatarUrl });
        // Refresh profile
        window.location.reload();
      }
    } catch (error) {
      console.error("Failed to upload avatar:", error);
    }
  };

  const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const uploadResponse = await uploadFile(file);
      if (uploadResponse.success) {
        // Backend now returns full URL, so we can use it directly
        const bannerUrl = uploadResponse.data.url;
        await updateBanner({ bannerUrl });
        // Refresh profile
        window.location.reload();
      }
    } catch (error) {
      console.error("Failed to upload banner:", error);
    }
  };

  if (loading || !profile) {
    return (
      <div className="w-full h-full bg-layout flex items-center justify-center">
        <p>Đang tải...</p>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-layout flex xl:px-[5%] px-4 xl:overflow-y-auto">
      <div className="w-full flex pt-4">
        <div className="xl:w-[75%] w-full h-full">
          <div className="flex items-center gap-2">
            <div className="relative w-[100px] h-[100px]">
              <img
                src={
                  profile?.avatar
                    ? `${profile.avatar}`
                    : "https://www.redditstatic.com/avatars/defaults/v2/avatar_default_0.png"
                }
                alt="Avatar"
                className="w-full h-full rounded-full object-cover border border-gray-200"
                onError={(e) => {
                  console.error("Avatar load error:", e.currentTarget.src);
                  e.currentTarget.src =
                    "https://www.redditstatic.com/avatars/defaults/v2/avatar_default_0.png";
                }}
                onLoad={() =>
                  console.log("Avatar loaded successfully:", profile?.avatar)
                }
              />
              <label className="absolute bottom-0 right-0 bg-tab-active p-2 rounded-full shadow-md hover:scale-105 transition cursor-pointer">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
                <svg
                  aria-hidden="true"
                  fill="currentColor"
                  height="16"
                  icon-name="add-media-outline"
                  viewBox="0 0 20 20"
                  width="16"
                  xmlns="http://www.w3.org/2000/svg"
                  className="text-primary"
                >
                  <path d="M14.6 2H5.4A3.4 3.4 0 002 5.4v9.2A3.4 3.4 0 005.4 18h9.2a3.4 3.4 0 003.4-3.4V5.4A3.4 3.4 0 0014.6 2zM5.4 3.8h9.2c.882 0 1.6.718 1.6 1.6v9.2c0 .484-.22.913-.561 1.207l-5.675-5.675a3.39 3.39 0 00-2.404-.996c-.87 0-1.74.332-2.404.996L3.8 11.488V5.4c0-.882.718-1.6 1.6-1.6zM3.8 14.6v-.567l2.629-2.628a1.59 1.59 0 011.131-.469c.427 0 .829.166 1.131.469l4.795 4.795H5.4c-.882 0-1.6-.718-1.6-1.6zm6.95-7.1a1.75 1.75 0 113.5 0 1.75 1.75 0 01-3.5 0z"></path>
                </svg>
              </label>
            </div>
            <div>
              <p className="font-bold text-[24px] text-search">
                {profile.firstName} {profile.lastName}
              </p>
              <p className="text-[14px] text-search-user font-medium">
                u/{profile.username}
              </p>
            </div>
          </div>
          <div className="flex items-center mt-8 gap-2">
            <button
              className={`rounded-full px-[10px] h-[40px] flex items-center gap-2 text-primary hover:bg-tab-active ${
                activeTab === "overview" ? "bg-tab-active" : ""
              }`}
              onClick={() => setActiveTab("overview")}
            >
              <p className="font-semibold">Overview</p>
            </button>
            <button
              className={`rounded-full px-[10px] h-[40px] flex items-center gap-2 text-primary hover:bg-tab-active ${
                activeTab === "posts" ? "bg-tab-active" : ""
              }`}
              onClick={() => setActiveTab("posts")}
            >
              <p className="font-semibold">Posts</p>
            </button>
            <button
              className={`rounded-full px-[10px] h-[40px] flex items-center gap-2 text-primary hover:bg-tab-active ${
                activeTab === "saved" ? "bg-tab-active" : ""
              }`}
              onClick={() => setActiveTab("saved")}
            >
              <p className="font-semibold">Saved</p>
            </button>
            <button
              className={`rounded-full px-[10px] h-[40px] flex items-center gap-2 text-primary hover:bg-tab-active ${
                activeTab === "history" ? "bg-tab-active" : ""
              }`}
              onClick={() => setActiveTab("history")}
            >
              <p className="font-semibold">History</p>
            </button>
            <button
              className={`rounded-full px-[10px] h-[40px] flex items-center gap-2 text-primary hover:bg-tab-active ${
                activeTab === "voted" ? "bg-tab-active" : ""
              }`}
              onClick={() => setActiveTab("voted")}
            >
              <p className="font-semibold">Voted</p>
            </button>
            <button
              className={`rounded-full px-[10px] h-[40px] flex items-center gap-2 text-primary hover:bg-tab-active ${
                activeTab === "comments" ? "bg-tab-active" : ""
              }`}
              onClick={() => setActiveTab("comments")}
            >
              <p className="font-semibold">Comments</p>
            </button>
          </div>
          <div className="w-full border-b border-content-title pb-1">
            <div ref={menuRef} className="relative flex gap-2 items-center">
              <button
                onClick={() => setOpen((p) => !p)}
                className="w-[60px] h-[32px] font-semibold rounded-full bg-btn-hover-icon flex gap-2 items-center justify-center text-tab text-[13px]"
              >
                Top <i className="fa-solid fa-chevron-down text-[11px]" />
              </button>

              {/* Dropdown */}
              <div
                className={`absolute top-[36px] z-40 left-[] w-[94px] bg-tab-popular-menu shadow-2xl rounded-xl origin-top transition-all duration-200 ${
                  open
                    ? "scale-100 opacity-100 pointer-events-auto"
                    : "scale-95 opacity-0 pointer-events-none"
                }`}
              >
                <p className="text-[17px] font-semibold mx-[16px] mt-[16px] mb-[8px] text-search">
                  Sort by
                </p>
                {["Top", "Hot", "New", "Rising"].map((label) => (
                  <button
                    key={label}
                    className="text-[17px] text-primary px-[14px] py-[8px] hover:bg-btn-hover-icon w-full text-left"
                    onClick={() => setOpen(false)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {activeTab === "overview" && (
            <div className="w-full pt-6 flex items-center justify-center flex-col">
              <img
                src="https://www.redditstatic.com/shreddit/assets/hmm-snoo.png"
                className="w-[60px] h-[95px]"
              />
              <p className="font-bold text-[24px] text-search">
                No overview available
              </p>
            </div>
          )}
          {activeTab === "posts" && (
            <div className="w-full h-full">
              <Post />
            </div>
          )}
          {activeTab === "saved" && (
            <div className="w-full h-full">
              <Saved />
            </div>
          )}
          {activeTab === "history" && (
            <div className="w-full h-full">
              <HistoryPost />
            </div>
          )}
          {activeTab === "voted" && (
            <div className="w-full h-full">
              <Vote />
            </div>
          )}
          {activeTab === "comments" && (
            <div className="w-full h-full">
              <CommentHistory />
            </div>
          )}
        </div>
        <div className="w-[25%] min-h-[150px] max-h-[500px] bg-user-detail ml-5 rounded-xl xl:block hidden">
          <div
            className="w-full h-[100px] rounded-t-xl bg-user-detail-banner relative"
            style={{
              backgroundImage: profile.banner
                ? `url(${profile.banner})`
                : undefined,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            <label className="absolute bottom-2 right-2 bg-tab-active p-2 rounded-full shadow-md hover:scale-105 transition cursor-pointer">
              <input
                type="file"
                accept="image/*"
                onChange={handleBannerUpload}
                className="hidden"
              />
              <svg
                aria-hidden="true"
                fill="currentColor"
                height="16"
                icon-name="add-media-outline"
                viewBox="0 0 20 20"
                width="16"
                xmlns="http://www.w3.org/2000/svg"
                className="text-primary"
              >
                <path d="M14.6 2H5.4A3.4 3.4 0 002 5.4v9.2A3.4 3.4 0 005.4 18h9.2a3.4 3.4 0 003.4-3.4V5.4A3.4 3.4 0 0014.6 2zM5.4 3.8h9.2c.882 0 1.6.718 1.6 1.6v9.2c0 .484-.22.913-.561 1.207l-5.675-5.675a3.39 3.39 0 00-2.404-.996c-.87 0-1.74.332-2.404.996L3.8 11.488V5.4c0-.882.718-1.6 1.6-1.6zM3.8 14.6v-.567l2.629-2.628a1.59 1.59 0 011.131-.469c.427 0 .829.166 1.131.469l4.795 4.795H5.4c-.882 0-1.6-.718-1.6-1.6zm6.95-7.1a1.75 1.75 0 113.5 0 1.75 1.75 0 01-3.5 0z"></path>
              </svg>
            </label>
          </div>
          <div className="p-4">
            <div className="flex items-center">
              <p className="font-bold text-[1rem] text-user-detail">
                {profile.firstName} {profile.lastName}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button className="text-[12px] font-semibold flex items-center gap-2 xl:justify-between justify-center min-w-[50px] xl:px-[10px] px-[7px] rounded-full bg-btn-interact text-content-title h-[32px]">
                <ShareNewOutlineIcon
                  className="text-content-title hover:text-orange-500"
                  size={16}
                />
                <span className="xl:block hidden">Share</span>
              </button>
            </div>
            <p className="text-search-user font-bold text-[14px] my-2">
              {profile.stats.followers} followers
            </p>
            <div className="flex items-center flex-wrap">
              <div className="w-1/2">
                <p className="text-[15px] font-semibold text-primary">
                  {profile.reputation}
                </p>
                <p className="text-[12px] text-search-user">Karma</p>
              </div>
              <div className="w-1/2">
                <p className="text-[15px] font-semibold text-primary">
                  {profile.stats.totalPosts}
                </p>
                <p className="text-[12px] text-search-user">Contributions</p>
              </div>
            </div>
            <div className="w-1/2 mt-3">
              <p className="text-[15px] font-semibold text-primary">
                {profile.accountAge}
              </p>
              <p className="text-[12px] text-search-user">Reddit Age (days)</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;
