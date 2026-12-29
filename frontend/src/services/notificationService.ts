import { apiClient } from './ticketService';

export type NotificationType =
  | 'in_progress'
  | 'assigned'
  | 'resolved'
  | 'comment'
  | 'system';

export interface NotificationItem {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  ticketId?: string;
  ticketCode?: string;
  isRead: boolean;
  createdAt: string;
}

export const getNotifications = () =>
  apiClient.get<NotificationItem[]>('/notifications');

export const markNotificationAsRead = (id: string) =>
  apiClient.patch<NotificationItem>(`/notifications/${id}/read`);

export const markAllNotificationsAsRead = () =>
  apiClient.patch('/notifications/read-all');
