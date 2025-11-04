import { useNavigate, useLocation } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import {
  HomeIcon,
  HomeFillIcon,
  PopularOutlineIcon,
  PopularFillIcon,
  CommunitiesOutlineIcon,
  CommunitiesFillIcon,
  AllFillIcon,
  AllOutlineIcon,
  AddOutlineIcon,
} from "../assets/icon/SliderBarIcon";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  isMobile?: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  isMobile = false,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isLoggedIn } = useAuth();

  const menuItems = [
    {
      icon: <HomeIcon />,
      iconactive: <HomeFillIcon />,
      label: "Trang chủ",
      path: "/",
    },
    {
      icon: <PopularOutlineIcon />,
      iconactive: <PopularFillIcon />,
      label: "Xu hướng",
      path: "/popular",
    },
    {
      icon: <CommunitiesOutlineIcon />,
      iconactive: <CommunitiesFillIcon />,
      label: "Cộng đồng",
      path: "/explore",
    },
    // "Tất cả" chỉ hiển thị khi đã đăng nhập
    ...(isLoggedIn
      ? [
          {
            icon: <AllOutlineIcon />,
            iconactive: <AllFillIcon />,
            label: "Tất cả",
            path: "/all",
          },
        ]
      : []),
  ];

  const handleNavigation = (path: string) => {
    navigate(path);
    if (isMobile) {
      onClose();
    }
  };

  const sidebarClasses = `
    ${isMobile ? "fixed inset-0 z-50" : "relative"}
    ${
      isOpen
        ? "translate-x-0"
        : isMobile
        ? "-translate-x-full"
        : "translate-x-0"
    }
    transition-transform duration-300 ease-in-out
    bg-layout border-r border-layout
    ${isMobile ? "w-[90%]" : ""}
    h-full
    flex flex-col
  `;

  return (
    <>
      {/* Mobile overlay */}
      {isMobile && isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={onClose}
        />
      )}

      <aside className={sidebarClasses}>
        {/* Navigation Menu */}
        <nav className="flex-1 p-4 ">
          <ul className="space-y-2  border-b border-layout pb-6">
            {menuItems.map((item, index) => {
              const isActive = location.pathname === item.path;

              return (
                <li key={index}>
                  <button
                    onClick={() => handleNavigation(item.path)}
                    className={`
                       w-full flex items-center space-x-3 px-3 py-2 rounded-lg
                       transition-colors duration-200
                       ${
                         isActive
                           ? "bg-tab-active text-sidebar-active"
                           : "text-sidebar  hover:bg-tab-hover hover:text-sidebar-active"
                       }
                     `}
                  >
                    <span className="text-lg">
                      {isActive ? item.iconactive : item.icon}
                    </span>
                    <span className="font-[400px] ">{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="py-6 border-b border-layout">
            <p className="uppercase text-tab">create group</p>

            <button
              className={`
                       w-full flex items-center space-x-3 px-3 py-2 rounded-lg
                       transition-colors duration-200
               
                         text-sidebar  hover:bg-tab-hover hover:text-sidebar-active
                       }
                     `}
            >
              <span className="text-lg">
                <AddOutlineIcon />
              </span>
              <span className="font-[400px] ">create group</span>
            </button>
          </div>
          <div className="py-6 border-b border-layout">
            <p className="uppercase text-tab">recent</p>

            <button
              className={`
                       w-full flex items-center space-x-3 px-3 py-2 rounded-lg
                       transition-colors duration-200
               
                         text-sidebar  hover:bg-tab-hover hover:text-sidebar-active
                       }
                     `}
            >
              <span className="text-lg">
                <img
                  src="https://styles.redditmedia.com/t5_2hk26o/styles/communityIcon_dmh40l73sjsf1.png?width=128&frame=1&auto=webp&s=21fc6fdca5d8b5619651e9f2902ab4b6e4e05f41"
                  className="w-[32px] rounded-full"
                />
              </span>
              <span className="font-[400px] ">name</span>
            </button>
          </div>
        </nav>
      </aside>
    </>
  );
};
