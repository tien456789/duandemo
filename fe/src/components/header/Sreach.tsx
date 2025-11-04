import { Link } from "react-router-dom";
import { SearchIcon } from "../../assets/icon/HeaderIcon";
import { useEffect, useRef, useState } from "react";

function Sreach() {
  const [searchModal, setSearchModal] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!searchModal) return;
      const target = event.target as Node;
      if (containerRef.current && !containerRef.current.contains(target)) {
        setSearchModal(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSearchModal(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [searchModal]);

  const closeAndNavigate = () => setSearchModal(false);

  return (
    <div ref={containerRef} className="flex flex-col items-center relative">
      {/* Search input */}
      <div
        onClick={() => setSearchModal(true)}
        className="xl:w-[590px] w-full z-[51] h-[97%] relative rounded-full search-input-wrapper hover:bg-[#f6f8f9] flex items-center px-3 bg-white shadow-sm"
      >
        <SearchIcon />

        <input
          type="text"
          placeholder="Tìm bất cứ điều gì"
          className="w-full h-full bg-transparent text-input rounded-full border pl-2 border-transparent py-2 focus:outline-none"
        />
      </div>

      {/* Dropdown hiển thị bên dưới, tách riêng hoàn toàn */}
      {searchModal && (
        <div className="w-[590px] z-50 mt-2 min-h-[250px] max-h-[500px] overflow-auto shadow-xl bg-layout rounded-lg absolute  flex flex-col pt-10">
          <Link
            to={""}
            onClick={closeAndNavigate}
            className="px-[16px] py-[8px] w-full flex hover:bg-tab-hover items-center border-y border-content h-[123px] justify-between"
          >
            <div className="flex flex-col  items-start max-w-[404px]">
              <p className="font-bold text-search text-[15px] text-end line-clamp-1">
                Gaza hostages release
              </p>
              <p className="text-search text-[13px] mb-2 line-clamp-2 text-start">
                Hamas hands over all remaining hostages to Israel, Trump says
                Gaza war over
              </p>
              <div className="flex gap-1 items-center">
                <img
                  src="https://www.redditstatic.com/avatars/defaults/v2/avatar_default_0.png"
                  className="w-[16px] h-[16px] rounded-full"
                />
                <p className="text-search-user text-[12px]">
                  redditor987654321
                </p>
              </div>
            </div>
            <img
              src="https://external-preview.redd.it/EgdhhCFvaMD5Y4b-rZytACqi1AtUqG3l8C33G4ZUKz8.jpeg?width=140&height=73&auto=webp&s=6a30d0d439344c8e404593a22111da045fd8c192"
              className="w-[96px] h-[72px] rounded-lg "
            />
          </Link>
          <Link
            to={""}
            onClick={closeAndNavigate}
            className="px-[16px] py-[8px] w-full flex hover:bg-tab-hover items-center border-y border-content h-[123px] justify-between"
          >
            <div className="flex flex-col  items-start max-w-[404px]">
              <p className="font-bold text-search text-[15px] text-end line-clamp-1">
                Gaza hostages release
              </p>
              <p className="text-search text-[13px] mb-2 line-clamp-2 text-start">
                Hamas hands over all remaining hostages to Israel, Trump says
                Gaza war over
              </p>
              <div className="flex gap-1 items-center">
                <img
                  src="https://www.redditstatic.com/avatars/defaults/v2/avatar_default_0.png"
                  className="w-[16px] h-[16px] rounded-full"
                />
                <p className="text-search-user text-[12px]">
                  redditor987654321
                </p>
              </div>
            </div>
            <img
              src="https://external-preview.redd.it/EgdhhCFvaMD5Y4b-rZytACqi1AtUqG3l8C33G4ZUKz8.jpeg?width=140&height=73&auto=webp&s=6a30d0d439344c8e404593a22111da045fd8c192"
              className="w-[96px] h-[72px] rounded-lg "
            />
          </Link>
        </div>
      )}
    </div>
  );
}

export default Sreach;

// Mobile full-screen search modal (UI thô)
export const MobileSearchModal: React.FC<{
  open: boolean;
  onClose: () => void;
}> = ({ open, onClose }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-layout">
      {/* Top input bar */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-layoutt">
        <button
          aria-label="Close"
          onClick={onClose}
          className="p-2 rounded-lg hover:bg-tab-hover"
        >
          ✕
        </button>
        <div className="flex-1">
          <div className="w-full h-[44px] rounded-full search-input-wrapper flex items-center px-3 bg-white">
            <SearchIcon />
            <input
              autoFocus
              type="text"
              placeholder="Tìm bất cứ điều gì"
              className="w-full h-full bg-transparent text-input rounded-full border pl-2 border-transparent focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Results list (placeholder) */}
      <div
        ref={containerRef}
        className="p-3  overflow-auto h-[calc(100vh-64px)]"
      >
        <Link
          to={""}
          onClick={onClose}
          className="px-[16px] py-[8px] w-full flex hover:bg-tab-hover items-center border-b border-content h-[123px] justify-between"
        >
          <div className="flex flex-col  items-start max-w-[404px]">
            <p className="font-bold text-search text-[15px] text-end line-clamp-1">
              Gaza hostages release
            </p>
            <p className="text-search text-[13px] mb-2 line-clamp-2 text-start">
              Hamas hands over all remaining hostages to Israel, Trump says Gaza
              war over
            </p>
            <div className="flex gap-1 items-center">
              <img
                src="https://www.redditstatic.com/avatars/defaults/v2/avatar_default_0.png"
                className="w-[16px] h-[16px] rounded-full"
              />
              <p className="text-search-user text-[12px]">redditor987654321</p>
            </div>
          </div>
          <img
            src="https://external-preview.redd.it/EgdhhCFvaMD5Y4b-rZytACqi1AtUqG3l8C33G4ZUKz8.jpeg?width=140&height=73&auto=webp&s=6a30d0d439344c8e404593a22111da045fd8c192"
            className="w-[96px] h-[72px] rounded-lg "
          />
        </Link>
        <Link
          to={""}
          onClick={onClose}
          className="px-[16px] py-[8px] w-full flex hover:bg-tab-hover items-center border-b border-content h-[123px] justify-between"
        >
          <div className="flex flex-col  items-start max-w-[404px]">
            <p className="font-bold text-search text-[15px] text-end line-clamp-1">
              Gaza hostages release
            </p>
            <p className="text-search text-[13px] mb-2 line-clamp-2 text-start">
              Hamas hands over all remaining hostages to Israel, Trump says Gaza
              war over
            </p>
            <div className="flex gap-1 items-center">
              <img
                src="https://www.redditstatic.com/avatars/defaults/v2/avatar_default_0.png"
                className="w-[16px] h-[16px] rounded-full"
              />
              <p className="text-search-user text-[12px]">redditor987654321</p>
            </div>
          </div>
          <img
            src="https://external-preview.redd.it/EgdhhCFvaMD5Y4b-rZytACqi1AtUqG3l8C33G4ZUKz8.jpeg?width=140&height=73&auto=webp&s=6a30d0d439344c8e404593a22111da045fd8c192"
            className="w-[96px] h-[72px] rounded-lg "
          />
        </Link>
      </div>
    </div>
  );
};
