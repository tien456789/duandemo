import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import {
  getUserNotifications,
  deleteNotification,
  INotification,
} from "../api/Notifications";
import useAuth from "../hooks/useAuth";

function Notifications() {
  const { isLoggedIn } = useAuth();
  const [notifications, setNotifications] = useState<INotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isLoggedIn) {
      fetchNotifications();
    } else {
      setLoading(false);
    }
  }, [isLoggedIn]);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const response = await getUserNotifications(1, 50);
      if (response.success) {
        setNotifications(response.data.notifications);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to fetch notifications");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteNotification = async (notificationId: string) => {
    try {
      await deleteNotification(notificationId);
      setNotifications((prev) =>
        prev.filter((notif) => notif.id !== notificationId)
      );
    } catch (err) {
      console.error("Failed to delete notification:", err);
    }
  };

  if (!isLoggedIn) {
    return (
      <div className=" bg-layout border-b border-layoutt h-full max-h-[calc(100vh-70px)] p-6 overflow-y-auto custom-scrollbar">
        <p className="text-2xl font-bold text-search h-12">Thông báo</p>
        <div className="flex items-center justify-center h-64">
          <p className="text-secondary">Vui lòng đăng nhập để xem thông báo</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className=" bg-layout border-b border-layoutt h-full max-h-[calc(100vh-70px)] p-6 overflow-y-auto custom-scrollbar">
        <p className="text-2xl font-bold text-search h-12">Thông báo</p>
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="bg-gray-300 dark:bg-gray-700 h-20 rounded-lg"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className=" bg-layout border-b border-layoutt h-full max-h-[calc(100vh-70px)] p-6 overflow-y-auto custom-scrollbar">
        <p className="text-2xl font-bold text-search h-12">Thông báo</p>
        <div className="flex items-center justify-center h-64">
          <p className="text-red-500">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className=" bg-layout border-b border-layoutt h-full max-h-[calc(100vh-70px)] p-6 overflow-y-auto custom-scrollbar">
      <p className="text-2xl font-bold text-search h-12">Thông báo</p>

      {notifications.length === 0 ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="text-6xl mb-4">🔔</div>
            <p className="text-secondary text-lg">Chưa có thông báo nào</p>
            <p className="text-search-user text-sm mt-2">
              Thông báo sẽ xuất hiện ở đây khi có hoạt động mới
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((notification) => (
            <div
              key={notification.id}
              className="notif-bg py-[23px] px-[20px] border-y border-content w-full min-h-[100px] relative"
            >
              {/* Header */}
              <div className="w-full flex items-center gap-3 mb-2">
                <div className="flex items-center gap-1">
                  <img
                    alt="logo"
                    src="https://www.redditstatic.com/avatars/defaults/v2/avatar_default_0.png"
                    className="w-[24px] rounded-full"
                  />
                  <p className="text-search text-[12px] font-semibold">
                    r/ShadowFight3_
                  </p>
                  <p className="text-search-user text-[12px]">•</p>
                  <p className="text-search-user text-[12px]">
                    {new Date(notification.createdAt).toLocaleString("vi-VN", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>

              {/* Title */}
              <p className="text-[20px] font-bold text-content-title mb-2">
                {notification.title}
              </p>

              {/* Content */}
              <p className="line-clamp-2 text-search">{notification.message}</p>

              {/* Delete button */}
              <button
                onClick={() => handleDeleteNotification(notification.id)}
                className="absolute top-2 right-2 text-red-500 hover:text-red-700 font-medium text-sm"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Notifications;
