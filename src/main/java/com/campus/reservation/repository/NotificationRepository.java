package com.campus.reservation.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.campus.reservation.model.Notification;
import com.campus.reservation.model.User;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

    List<Notification> findByUserOrderByCreatedAtDesc(User user);

    List<Notification> findByUser(User user);

    long countByUserAndReadFalse(User user);
}
