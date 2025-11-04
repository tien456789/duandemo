import { useState, useEffect, useRef } from "react";
import Post from "../components/History/Post";
import CommentHistory from "../components/History/Comment";
import { OverflowHorizontalIcon } from "../assets/icon/HeaderIcon";
import { PlusIcon } from "../assets/icon/User";
import { ChatIcon } from "../assets/icon/User";
function UserDetail() {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const [activeTab, setActiveTab] = useState("overview");
  // Đóng khi click ra ngoài
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  return (
    <div className="w-full h-full bg-layout flex xl:px-[5%] px-4 xl:overflow-y-auto">
      <div className="w-full  flex pt-4">
        <div className="xl:w-[75%] w-full h-full">
          <div className="flex items-center gap-2">
            <img
              src="https://styles.redditmedia.com/t5_cepagh/styles/profileIcon_ffmmx4pepwpd1.png?s=61bab131ec1b8365e9cc29eac9f74e7c4420e81b"
              className="w-[64px] h-[64px] rounded-full"
            />
            <div>
              <p className="font-bold text-[24px] text-search">GODLIKE-host</p>
              <p className="text-[14px] text-search-user font-medium">
                u/GODLIKE-host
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
              <p className="font-semibold "> Overview </p>
            </button>
            <button
              className={`rounded-full px-[10px] h-[40px] flex items-center gap-2 text-primary hover:bg-tab-active ${
                activeTab === "posts" ? "bg-tab-active" : ""
              }`}
              onClick={() => setActiveTab("posts")}
            >
              <p className="font-semibold ">Posts</p>
            </button>
            <button
              className={`rounded-full px-[10px] h-[40px] flex items-center gap-2 text-primary hover:bg-tab-active ${
                activeTab === "comments" ? "bg-tab-active" : ""
              }`}
              onClick={() => setActiveTab("comments")}
            >
              <p className="font-semibold ">Comments</p>
            </button>
          </div>
          <div className="w-full  border-b border-content-title pb-1">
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
          {activeTab === "comments" && (
            <div className="w-full h-full">
              <CommentHistory />
            </div>
          )}
        </div>
        <div className="w-[25%] h-[150px] bg-user-detail ml-5 rounded-xl p-4 xl:block hidden">
          <div className="flex justify-between items-center ">
            <p className="font-bold text-[1rem] text-user-detail">
              GODLIKE-host
            </p>
            <button className="h-10 xl:min-w-[40px] xl:px-2 text-icon bg-btn-hover-icon rounded-full">
              <OverflowHorizontalIcon />
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button className="text-white bg-btn-join text-[13px] w-[81px] font-semibold h-[32px] rounded-full px-3 py-1 flex items-center gap-2">
              <PlusIcon />
              Follow
            </button>
            <button className="text-primary bg-tab-hover-dark text-[13px]  min-w-[81px] font-semibold h-[32px] rounded-full px-3 py-1 flex items-center gap-2">
              <ChatIcon />
              Start Chat
            </button>
          </div>
          <div className="flex items-center mt-4">
            <div className="w-[100px]">
              <p className="text-[15px] font-semibold text-primary">333k</p>
              <p className="text-[12px] text-search-user">Karma</p>
            </div>
            <div className="">
              <p className="text-[15px] font-semibold text-primary">33k</p>
              <p className="text-[12px] text-search-user">Contributions </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default UserDetail;
