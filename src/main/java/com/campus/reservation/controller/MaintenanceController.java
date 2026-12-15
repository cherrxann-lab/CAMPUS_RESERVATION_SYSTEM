package com.campus.reservation.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.campus.reservation.model.Maintenance;
import com.campus.reservation.service.MaintenanceService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;

@RestController
@RequestMapping("/api/admin/maintenance")
public class MaintenanceController {

    private final MaintenanceService maintenanceService;
    private final com.campus.reservation.service.AuditLogService auditLogService;

    public MaintenanceController(MaintenanceService maintenanceService,
                                 com.campus.reservation.service.AuditLogService auditLogService) {
        this.maintenanceService = maintenanceService;
        this.auditLogService = auditLogService;
    }

    @GetMapping
    public List<Maintenance> getAll() {
        return maintenanceService.getAll();
    }

    @GetMapping("/{id}")
    public Maintenance getById(@PathVariable Long id) {
        return maintenanceService.getById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Maintenance create(
            @Valid @RequestBody MaintenanceRequest request,
            @org.springframework.security.core.annotation.AuthenticationPrincipal
            com.campus.reservation.security.UserPrincipal principal) {
        Maintenance saved = maintenanceService.create(
                request.getFacilityId(),
                request.getDescription(),
                request.getPriority(),
                request.getAssignedToId(),
                request.getStartDate(),
                request.getEndDate(),
                request.getStatus());
        try {
            auditLogService.log(principal == null ? null : principal.getId(),
                    "CREATE_MAINTENANCE", "Maintenance", saved.getId(), request.getDescription());
        } catch (Exception ignored) {
        }
        return saved;
    }

    @PutMapping("/{id}")
    public Maintenance update(@PathVariable Long id, @RequestBody Maintenance maintenance) {
        return maintenanceService.update(id, maintenance);
    }

    @PutMapping("/{id}/status")
    public Maintenance updateStatus(
            @PathVariable Long id,
            @RequestBody StatusRequest request,
            @org.springframework.security.core.annotation.AuthenticationPrincipal
            com.campus.reservation.security.UserPrincipal principal) {
        Maintenance saved = maintenanceService.updateStatus(id, request.getStatus());
        try {
            auditLogService.log(principal == null ? null : principal.getId(),
                    "UPDATE_MAINTENANCE", "Maintenance", id, request.getStatus());
        } catch (Exception ignored) {
        }
        return saved;
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(
            @PathVariable Long id,
            @org.springframework.security.core.annotation.AuthenticationPrincipal
            com.campus.reservation.security.UserPrincipal principal) {
        maintenanceService.delete(id);
        try {
            auditLogService.log(principal == null ? null : principal.getId(),
                    "DELETE_MAINTENANCE", "Maintenance", id, "Deleted");
        } catch (Exception ignored) {
        }
    }

    public static class MaintenanceRequest {
        private Long facilityId;
        @NotBlank
        private String description;
        private String priority;
        private Long assignedToId;
        private java.time.LocalDateTime startDate;
        private java.time.LocalDateTime endDate;
        private String status;

        public Long getFacilityId() { return facilityId; }
        public void setFacilityId(Long facilityId) { this.facilityId = facilityId; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public String getPriority() { return priority; }
        public void setPriority(String priority) { this.priority = priority; }
        public Long getAssignedToId() { return assignedToId; }
        public void setAssignedToId(Long assignedToId) { this.assignedToId = assignedToId; }
        public java.time.LocalDateTime getStartDate() { return startDate; }
        public void setStartDate(java.time.LocalDateTime startDate) { this.startDate = startDate; }
        public java.time.LocalDateTime getEndDate() { return endDate; }
        public void setEndDate(java.time.LocalDateTime endDate) { this.endDate = endDate; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
    }

    public static class StatusRequest {
        private String status;
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
    }
}
