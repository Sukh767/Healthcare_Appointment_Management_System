package org.healthcare.service;


import org.healthcare.dto.response.notification.NotificationCountResponse;
import org.healthcare.dto.response.notification.NotificationResponse;
import org.healthcare.entity.User;

import java.util.List;

public interface NotificationService {
    void createNotification(User user, String message);
    List<NotificationResponse> getUnreadNotificationsForUser(User user);
    NotificationResponse markAsRead(Long notificationId, User currentUser);
    List<NotificationResponse> markAllAsRead(User currentUser);
    NotificationCountResponse countUnreadNotifications(User currentUser);
}