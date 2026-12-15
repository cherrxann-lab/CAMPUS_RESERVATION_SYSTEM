package com.campus.reservation.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.campus.reservation.model.SystemSettings;
import com.campus.reservation.service.SystemSettingsService;

@RestController
@RequestMapping("/api/admin/settings")
public class SystemSettingsController {

    private final SystemSettingsService systemSettingsService;
    private final com.campus.reservation.service.AuditLogService auditLogService;

    public SystemSettingsController(SystemSettingsService systemSettingsService,
                                    com.campus.reservation.service.AuditLogService auditLogService) {
        this.systemSettingsService = systemSettingsService;
        this.auditLogService = auditLogService;
    }

    @GetMapping
    public SystemSettings get() {
        return systemSettingsService.get();
    }

    @PutMapping
    public SystemSettings save(
            @RequestBody SystemSettings settings,
            @org.springframework.security.core.annotation.AuthenticationPrincipal
            com.campus.reservation.security.UserPrincipal principal) {
        SystemSettings saved = systemSettingsService.save(settings);
        try {
            auditLogService.log(principal == null ? null : principal.getId(),
                    "UPDATE_SETTINGS", "SystemSettings", 1L, "Settings updated");
        } catch (Exception ignored) {
        }
        return saved;
    }
}
