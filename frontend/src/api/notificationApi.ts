import { apiClient } from './client';

export interface Notification {
  id: string;
  userId: string;
  complaintId?: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  complaint?: {
    id: string;
    title: string;
    status: string;
  };
}

export interface NotificationListResponse {
  items: Notification[];
  total: number;
  page: number;
  limit: number;
  unreadCount: number;
}

export interface UnreadCountResponse {
  count: number;
}

export const getNotifications = async (params?: {
  page?: number;
  limit?: number;
  unread?: boolean;
}): Promise<NotificationListResponse> => {
  const res = await apiClient.get<NotificationListResponse>('/notifications', { params });
  return res.data;
};

export const getUnreadCount = async (): Promise<number> => {
  const res = await apiClient.get<UnreadCountResponse>('/notifications/unread-count');
  return res.data.count;
};

export const markNotificationAsRead = async (id: string): Promise<Notification> => {
  const res = await apiClient.put<Notification>(`/notifications/${id}/read`);
  return res.data;
};

export const markAllNotificationsAsRead = async (): Promise<void> => {
  await apiClient.put('/notifications/read-all');
};

