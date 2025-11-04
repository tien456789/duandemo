import api from './api';

export interface INotification {
  id: string;
  type: 'NEW_POST' | 'NEW_COMMENT' | 'VOTE' | 'FOLLOW' | 'GROUP_POST' | 'MENTION' | 'SYSTEM';
  title: string;
  message: string;
  isRead: boolean;
  data?: any;
  userId: string;
  createdAt: string;
}

export interface INotificationsResponse {
  success: boolean;
  data: {
    notifications: INotification[];
    unreadCount: number;
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  };
}

// Lấy danh sách thông báo của user
export async function getUserNotifications(
  page: number = 1,
  limit: number = 20
): Promise<INotificationsResponse> {
  const { data } = await api.get('/notifications', {
    params: { page, limit }
  });
  return data;
}

// Đánh dấu thông báo là đã đọc
export async function markNotificationAsRead(notificationId: string): Promise<{ success: boolean; data: INotification }> {
  const { data } = await api.put(`/notifications/${notificationId}/read`);
  return data;
}

// Đánh dấu tất cả thông báo là đã đọc
export async function markAllNotificationsAsRead(): Promise<{ success: boolean; data: { message: string } }> {
  const { data } = await api.put('/notifications/read-all');
  return data;
}

// Xóa thông báo
export async function deleteNotification(notificationId: string): Promise<{ success: boolean; data: { message: string } }> {
  const { data } = await api.delete(`/notifications/${notificationId}`);
  return data;
}
