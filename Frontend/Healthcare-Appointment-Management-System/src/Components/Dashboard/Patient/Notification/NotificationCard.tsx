import React, { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import { Bell, BellRing, Check, Mail } from "lucide-react";
import { useAuth } from "../../../../Context/AuthContext";
import "./Notifications.css";
import type { Notification } from "../../../../api/types";
import { getUnreadNotifications, markAllNotificationsAsRead, markNotificationAsRead } from "../../../../api/notificationService";

const NotificationCard: React.FC = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Data fetching with polling
  const fetchNotifications = useCallback(async () => {
    if (!user) {
      setNotifications([]);
      return;
    }
    setIsLoading(true);
    try {
      const apiNotifications = await getUnreadNotifications();
      setNotifications(apiNotifications);
    } catch (error) {
      console.error("Error fetching notifications:", error);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchNotifications();
    const intervalId = setInterval(fetchNotifications, 20000);
    return () => clearInterval(intervalId);
  }, [fetchNotifications]);

  // API handlers
  const handleMarkAsRead = async (id: number) => {
    try {
      await markNotificationAsRead(id);
      setNotifications(prev => prev.filter(n => n.id !== id));
      toast.success("Notification marked as read");
    } catch (error) {
      toast.error("Failed to mark notification as read.");
    }
  };

  const handleMarkAllAsRead = async () => {
    if (notifications.length === 0) return;
    try {
      await markAllNotificationsAsRead();
      setNotifications([]);
      toast.success("All notifications marked as read.");
    } catch (error) {
      toast.error("Failed to mark all as read.");
    }
  };

  const unreadCount = notifications.length;

  return (
    <div className="notification-card-wrapper">
      <div className="notification-card">
        <div className="notification-card__header">
          <div className="notification-card__title-section">
            <BellRing size={20} />
            <h3 className="notification-card__title">Notifications</h3>
            {unreadCount > 0 && (
              <span className="notification-card__badge">{unreadCount}</span>
            )}
          </div>
          <button
            className="notification-card__mark-all"
            onClick={handleMarkAllAsRead}
            disabled={unreadCount === 0}
          >
            Mark all as read
          </button>
        </div>
        
        <div className="notification-card__content">
          {isLoading ? (
            <div className="notification-card__loading">
              <div className="loading-spinner"></div>
              <p>Loading notifications...</p>
            </div>
          ) : unreadCount === 0 ? (
            <div className="notification-card__empty">
              <Bell size={32} />
              <p>You're all caught up!</p>
              <span>No new notifications</span>
            </div>
          ) : (
            <div className="notification-card__list">
              {notifications.map((notification) => (
                <div key={notification.id} className="notification-card__item">
                  <div className="notification-card__item-icon">
                    <Mail size={16} />
                  </div>
                  <div className="notification-card__item-content">
                    <p className="notification-card__message">{notification.message}</p>
                    <span className="notification-card__time">
                      {notification.createdAt ? new Date(notification.createdAt).toLocaleTimeString([], { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      }) : 'Recently'}
                    </span>
                  </div>
                  <button
                    className="notification-card__action"
                    title="Mark as read"
                    onClick={() => handleMarkAsRead(notification.id)}
                  >
                    <Check size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NotificationCard;