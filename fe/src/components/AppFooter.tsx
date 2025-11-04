import { TabBar } from "antd-mobile";
import { useNavigate, useLocation } from "react-router-dom";
import { HeartOutline, UserOutline } from "antd-mobile-icons";

export const AppFooter: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const tabs = [
    { key: "/", title: "Home", icon: <HeartOutline /> },
    { key: "/profile", title: "Profile", icon: <UserOutline /> },
  ];

  return (
    <div className="bg-layout border-t border-layout">
      <TabBar
        activeKey={location.pathname}
        onChange={(key) => navigate(key)}
        style={{
          background: "var(--color-layout-bg)",
          borderTop: "1px solid var(--color-border-layout)",
          color: "var(--color-text-primary)",
        }}
      >
        {tabs.map((item) => (
          <TabBar.Item
            key={item.key}
            icon={item.icon}
            title={item.title}
            style={{
              color:
                location.pathname === item.key
                  ? "var(--color-text-primary)"
                  : "var(--color-text-tab)",
            }}
          />
        ))}
      </TabBar>
    </div>
  );
};
