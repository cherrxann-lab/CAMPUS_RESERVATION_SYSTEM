
package com.campus.reservation.controller;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.campus.reservation.dto.ReservationResponseDTO;
import com.campus.reservation.model.Facility;
import com.campus.reservation.model.Reservation;
import com.campus.reservation.service.FacilityService;
import com.campus.reservation.service.ReservationService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/facilities")
public class FacilityController {

    private final FacilityService facilityService;
    private final ReservationService reservationService;
    private final com.campus.reservation.service.AuditLogService auditLogService;

    public FacilityController(
            FacilityService facilityService,
            ReservationService reservationService,
            com.campus.reservation.service.AuditLogService auditLogService) {
        this.facilityService = facilityService;
        this.reservationService = reservationService;
        this.auditLogService = auditLogService;
    }

    // All facilities, including unavailable ones.
    // Access should be restricted to ADMIN.
    @GetMapping
    public List<Facility> getAllFacilities(
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) String building,
            @RequestParam(required = false) String roomNumber,
            @RequestParam(required = false) Integer minCapacity,
            @RequestParam(required = false) Integer maxCapacity,
            @RequestParam(required = false) Boolean available,
            @RequestParam(required = false) List<Long> equipment) {

        List<Facility> result = facilityService.searchFacilities(
                type, location, building, roomNumber, minCapacity, maxCapacity, available);

        if (equipment != null && !equipment.isEmpty()) {
            result = result.stream()
                    .filter(f -> f.getEquipment().stream()
                            .anyMatch(e -> equipment.contains(e.getId())))
                    .toList();
        }
        return result;
    }

    // Available facilities only.
    // Accessible to authenticated users.
    @GetMapping("/available")
    public List<Facility> getAvailableFacilities() {
        return facilityService.getAvailableFacilities();
    }

    @GetMapping("/{id}")
    public Facility getFacilityById(@PathVariable Long id) {
        return facilityService.getFacilityById(id);
    }

    /** Real-time availability: booked slots for a facility on a date. */
    @GetMapping("/{id}/availability")
    public Map<String, Object> getAvailability(
            @PathVariable Long id,
            @RequestParam(required = false) String date) {

        LocalDate target = (date == null || date.isBlank())
                ? LocalDate.now()
                : LocalDate.parse(date);

        List<Reservation> booked = reservationService.getBookedSlots(id, target);

        List<Map<String, Object>> slots = booked.stream()
                .map(r -> Map.<String, Object>of(
                        "reservationId", r.getId(),
                        "start", r.getStartTime().toString(),
                        "end", r.getEndTime().toString(),
                        "status", r.getStatus().name()))
                .toList();

        return Map.of(
                "facilityId", id,
                "date", target.toString(),
                "bookedSlots", slots);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Facility addFacility(
            @Valid @RequestBody Facility facility,
            @org.springframework.security.core.annotation.AuthenticationPrincipal
            com.campus.reservation.security.UserPrincipal principal) {
        Facility saved = facilityService.createFacility(facility);
        try {
            auditLogService.log(principal == null ? null : principal.getId(),
                    "CREATE_FACILITY", "Facility", saved.getId(), saved.getName());
        } catch (Exception ignored) {
        }
        return saved;
    }

    @PutMapping("/{id}")
    public Facility updateFacility(
            @PathVariable Long id,
            @Valid @RequestBody Facility updatedFacility,
            @org.springframework.security.core.annotation.AuthenticationPrincipal
            com.campus.reservation.security.UserPrincipal principal) {

        Facility saved = facilityService.updateFacility(id, updatedFacility);
        try {
            auditLogService.log(principal == null ? null : principal.getId(),
                    "UPDATE_FACILITY", "Facility", id, saved.getName());
        } catch (Exception ignored) {
        }
        return saved;
    }

    @PutMapping("/{id}/availability")
    public Facility setAvailability(
            @PathVariable Long id,
            @RequestBody Map<String, Boolean> body,
            @org.springframework.security.core.annotation.AuthenticationPrincipal
            com.campus.reservation.security.UserPrincipal principal) {
        boolean available = Boolean.TRUE.equals(body.get("available"));
        Facility saved = facilityService.setAvailability(id, available);
        try {
            auditLogService.log(principal == null ? null : principal.getId(),
                    "UPDATE_FACILITY_AVAILABILITY", "Facility", id,
                    available ? "Available" : "Unavailable");
        } catch (Exception ignored) {
        }
        return saved;
    }

    @PutMapping("/{id}/archive")
    public Facility setArchived(
            @PathVariable Long id,
            @RequestBody Map<String, Boolean> body,
            @org.springframework.security.core.annotation.AuthenticationPrincipal
            com.campus.reservation.security.UserPrincipal principal) {
        boolean archived = Boolean.TRUE.equals(body.get("archived"));
        Facility saved = facilityService.setArchived(id, archived);
        try {
            auditLogService.log(principal == null ? null : principal.getId(),
                    archived ? "ARCHIVE_FACILITY" : "RESTORE_FACILITY",
                    "Facility", id, saved.getName());
        } catch (Exception ignored) {
        }
        return saved;
    }

    /** Link equipment to a facility. */
    @PutMapping("/{id}/equipment")
    public Facility setEquipment(
            @PathVariable Long id,
            @RequestBody List<Long> equipmentIds) {

        return facilityService.setEquipment(id, equipmentIds);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteFacility(
            @PathVariable Long id,
            @org.springframework.security.core.annotation.AuthenticationPrincipal
            com.campus.reservation.security.UserPrincipal principal) {
        facilityService.deleteFacility(id);
        try {
            auditLogService.log(principal == null ? null : principal.getId(),
                    "DELETE_FACILITY", "Facility", id, "Deleted");
        } catch (Exception ignored) {
        }
    }
}
