package com.campus.reservation.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.campus.reservation.model.SystemSettings;
import com.campus.reservation.repository.SystemSettingsRepository;

@Service
public class SystemSettingsService {

    private final SystemSettingsRepository repository;

    public SystemSettingsService(SystemSettingsRepository repository) {
        this.repository = repository;
    }

    public SystemSettings get() {
        return repository.findById(1L).orElseGet(() -> {
            SystemSettings s = new SystemSettings();
            s.setId(1L);
            return repository.save(s);
        });
    }

    @Transactional
    public SystemSettings save(SystemSettings updated) {
        SystemSettings s = get();
        s.setSystemName(updated.getSystemName());
        s.setApprovalRequired(updated.isApprovalRequired());
        s.setMaxActiveReservations(updated.getMaxActiveReservations());
        s.setAdvanceBookingDays(updated.getAdvanceBookingDays());
        s.setMaxReservationHours(updated.getMaxReservationHours());
        s.setMaintenanceMode(updated.isMaintenanceMode());
        s.setDefaultTheme(updated.getDefaultTheme());
        s.setEnableNotifications(updated.isEnableNotifications());
        s.setMaxHoursPerDay(updated.getMaxHoursPerDay());
        s.setMaxHoursPerWeek(updated.getMaxHoursPerWeek());
        s.setMinLeadMinutes(updated.getMinLeadMinutes());
        s.setNoShowGraceMinutes(updated.getNoShowGraceMinutes());
        s.setCancellationDeadlineHours(updated.getCancellationDeadlineHours());
        s.setOperatingHours(updated.getOperatingHours());
        s.setBookingDays(updated.getBookingDays());
        return repository.save(s);
    }
}
