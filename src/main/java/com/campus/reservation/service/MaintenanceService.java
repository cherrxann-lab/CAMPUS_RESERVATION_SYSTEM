package com.campus.reservation.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.campus.reservation.exception.ResourceNotFoundException;
import com.campus.reservation.model.Facility;
import com.campus.reservation.model.Maintenance;
import com.campus.reservation.model.User;
import com.campus.reservation.repository.FacilityRepository;
import com.campus.reservation.repository.MaintenanceRepository;
import com.campus.reservation.repository.UserRepository;

@Service
public class MaintenanceService {

    private final MaintenanceRepository maintenanceRepository;
    private final FacilityRepository facilityRepository;
    private final UserRepository userRepository;

    public MaintenanceService(MaintenanceRepository maintenanceRepository,
                              FacilityRepository facilityRepository,
                              UserRepository userRepository) {
        this.maintenanceRepository = maintenanceRepository;
        this.facilityRepository = facilityRepository;
        this.userRepository = userRepository;
    }

    public List<Maintenance> getAll() {
        return maintenanceRepository.findAll();
    }

    public Maintenance getById(Long id) {
        return maintenanceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Maintenance", "id", id));
    }

    public List<Maintenance> getByFacility(Long facilityId) {
        return maintenanceRepository.findByFacilityId(facilityId);
    }

    @Transactional
    public Maintenance create(Long facilityId, String description, String priority,
                            Long assignedToId, java.time.LocalDateTime startDate,
                            java.time.LocalDateTime endDate, String status) {
        Facility facility = facilityRepository.findById(facilityId)
                .orElseThrow(() -> new ResourceNotFoundException("Facility", "id", facilityId));
        if (startDate == null || endDate == null || !endDate.isAfter(startDate)) {
            throw new IllegalArgumentException("Maintenance end time must be after the start time.");
        }
        Maintenance m = new Maintenance();
        m.setFacility(facility);
        m.setDescription(description);
        if (priority != null) {
            m.setPriority(parsePriority(priority));
        }
        if (assignedToId != null) {
            User u = userRepository.findById(assignedToId).orElse(null);
            m.setAssignedTo(u);
        }
        m.setStartDate(startDate);
        m.setEndDate(endDate);
        if (status != null) {
            m.setStatus(parseStatus(status));
        }
        // Maintenance blocks only the affected time window through the
        // conflict query. Do not mark the whole room unavailable.
        return maintenanceRepository.save(m);
    }

    @Transactional
    public Maintenance updateStatus(Long id, String status) {
        Maintenance m = getById(id);
        m.setStatus(parseStatus(status));
        return maintenanceRepository.save(m);
    }

    private Maintenance.Status parseStatus(String status) {
        try {
            return Maintenance.Status.valueOf(status.trim().toUpperCase());
        } catch (Exception ex) {
            throw new IllegalArgumentException("Select a valid maintenance status.");
        }
    }

    private Maintenance.Priority parsePriority(String priority) {
        try {
            return Maintenance.Priority.valueOf(priority.trim().toUpperCase());
        } catch (Exception ex) {
            throw new IllegalArgumentException("Select a valid maintenance priority.");
        }
    }

    @Transactional
    public Maintenance update(Long id, Maintenance updated) {
        Maintenance m = getById(id);
        if (updated.getDescription() != null) m.setDescription(updated.getDescription());
        if (updated.getPriority() != null) m.setPriority(updated.getPriority());
        if (updated.getStartDate() != null) m.setStartDate(updated.getStartDate());
        if (updated.getEndDate() != null) m.setEndDate(updated.getEndDate());
        if (updated.getStatus() != null) m.setStatus(updated.getStatus());
        m.setAssignedTo(updated.getAssignedTo());
        return maintenanceRepository.save(m);
    }

    @Transactional
    public void delete(Long id) {
        Maintenance m = getById(id);
        maintenanceRepository.delete(m);
    }
}
