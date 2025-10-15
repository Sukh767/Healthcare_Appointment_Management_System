package org.healthcare.repository;

import org.healthcare.entity.Notification;
import org.healthcare.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    // Finds all unread notifications for a user, showing the newest first
    List<Notification> findByUserAndIsReadFalseOrderByIdDesc(User user);

    /**
     * This explicitly counts Notification entities where the user's ID matches
     * and the isRead flag is false.
     *
     * @param userId The ID of the user.
     * @return The total count of unread notifications.
     */
    @Query("SELECT COUNT(n) FROM Notification n WHERE n.user.id = :userId AND n.isRead = false")
    long countUnreadNotificationsByUserId(@Param("userId") Long userId);


}