
import axiosInstance from '../utils/axios';
import type { Notification, NotificationCountResponse } from './types';

/**
 * Fetches all unread notifications for the currently logged-in user.
 */
export const getUnreadNotifications = async (): Promise<Notification[]> => {
  const response = await axiosInstance.get('/api/notifications');
  console.log(response)
  return response.data.data;
};

/**
 * Marks a specific notification as read.
 */
export const markNotificationAsRead = async (notificationId: number): Promise<Notification> => {
  const response = await axiosInstance.patch(`/api/notifications/${notificationId}/read`);
  return response.data.data;
};

/**
 * Marks all unread notifications as read for the current user.
 */
export const markAllNotificationsAsRead = async (): Promise<Notification[]> => {
  const response = await axiosInstance.patch('/api/notifications/read-all');
  return response.data.data;
};

/**
 * Fetches the count of unread notifications for the current user.
 */
export const getUnreadNotificationCount = async (): Promise<NotificationCountResponse> => {
  const response = await axiosInstance.get(
    "/api/notifications/unread-count"
  );
  console.log(response);
  return response.data.data;
};