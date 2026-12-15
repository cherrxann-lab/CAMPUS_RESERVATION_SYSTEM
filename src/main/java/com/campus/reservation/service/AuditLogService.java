package com.campus.reservation.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.campus.reservation.model.AuditLog;
import com.campus.reservation.model.User;
import com.campus.reservation.repository.AuditLogRepository;
import com.campus.reservation.repository.UserRepository;

@Service
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;
    private final UserRepository userRepository;

    public AuditLogService(AuditLogRepository auditLogRepository, UserRepository userRepository) {
        this.auditLogRepository = auditLogRepository;
        this.userRepository = userRepository;
    }

    public List<AuditLog> getAll() {
        return auditLogRepository.findAllByOrderByCreatedAtDesc();
    }

    @Transactional
    public AuditLog log(Long adminId, String action, String entityType, Long entityId, String details) {
        AuditLog log = new AuditLog();
        if (adminId != null) {
            User admin = userRepository.findById(adminId).orElse(null);
            log.setAdmin(admin);
        }
        log.setAction(action);
        log.setEntityType(entityType);
        log.setEntityId(entityId);
        log.setDetails(details);
        return auditLogRepository.save(log);
    }
}
