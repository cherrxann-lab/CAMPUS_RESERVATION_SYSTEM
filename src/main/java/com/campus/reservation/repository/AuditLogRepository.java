package com.campus.reservation.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.campus.reservation.model.AuditLog;

public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {
    List<AuditLog> findAllByOrderByCreatedAtDesc();

    List<AuditLog> findByAdmin(com.campus.reservation.model.User admin);
}
