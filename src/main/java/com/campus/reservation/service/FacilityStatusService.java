package com.campus.reservation.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.campus.reservation.dto.FacilityStatusDTO;
import com.campus.reservation.dto.ReservationResponseDTO;
import com.campus.reservation.model.Facility;
import com.campus.reservation.model.Maintenance;
import com.campus.reservation.model.Reservation;
import com.campus.reservation.repository.FacilityRepository;
import com.campus.reservation.repository.MaintenanceRepository;
import com.campus.reservation.repository.ReservationRepository;

/**
 * Calculates real-time room status from reservation and maintenance records.
 */
@Service
public class FacilityStatusService {

    private static final String AVAILABLE = "AVAILABLE";
    private static final String RESERVED = "RESERVED";
    private static final String IN_USE = "IN_USE";
    private static final String UNDER_MAINTENANCE = "UNDER_MAINTENANCE";
    private static final String UNAVAILABLE = "UNAVAILABLE";

    private final FacilityRepository facilityRepository;
    private final ReservationRepository reservationRepository;
    private final MaintenanceRepository maintenanceRepository;

    public FacilityStatusService(
            FacilityRepository facilityRepository,
            ReservationRepository reservationRepository,
            MaintenanceRepository maintenanceRepository) {
        this.facilityRepository = facilityRepository;
        this.reservationRepository = reservationRepository;
        this.maintenanceRepository = maintenanceRepository;
    }

    public Map<String, Object> getStatusOverview(
            LocalDate date,
            LocalTime startTime,
            LocalTime endTime) {

        LocalDateTime now = LocalDateTime.now();
        boolean hasDate = date != null;
        boolean hasStart = startTime != null;
        boolean hasEnd = endTime != null;
        LocalDate targetDate = hasDate ? date : now.toLocalDate();

        boolean realtime = !hasDate && !hasStart && !hasEnd;
        LocalDateTime windowStart;
        LocalDateTime windowEnd;

        if (realtime) {
            windowStart = now;
            windowEnd = targetDate.plusDays(1).atStartOfDay();
        } else {
            LocalTime start = hasStart ? startTime : LocalTime.MIN;
            LocalTime end = hasEnd ? endTime : LocalTime.of(23, 59, 59);
            windowStart = targetDate.atTime(start);
            windowEnd = targetDate.atTime(end);
            if (!windowEnd.isAfter(windowStart)) {
                if (hasStart && !hasEnd) {
                    windowEnd = targetDate.plusDays(1).atStartOfDay();
                } else if (hasStart && hasEnd) {
                    throw new IllegalArgumentException("End time must be after start time.");
                } else {
                    windowEnd = targetDate.plusDays(1).atStartOfDay();
                }
            }
        }

        final LocalDateTime rangeStart = windowStart;
        final LocalDateTime rangeEnd = windowEnd;

        List<Facility> facilities = facilityRepository.findAll().stream()
                .filter(f -> !f.isArchived())
                .sorted(Comparator.comparing(Facility::getName, Comparator.nullsLast(String.CASE_INSENSITIVE_ORDER))
                        .thenComparing(Facility::getId))
                .toList();

        Map<Long, List<Reservation>> reservationsByFacility = new HashMap<>();
        for (Reservation r : reservationRepository.findAll()) {
            if (r.getFacility() == null || r.getFacility().getId() == null) {
                continue;
            }
            reservationsByFacility
                    .computeIfAbsent(r.getFacility().getId(), key -> new ArrayList<>())
                    .add(r);
        }

        Map<Long, List<Maintenance>> maintenanceByFacility = new HashMap<>();
        for (Maintenance m : maintenanceRepository.findAll()) {
            if (m.getFacility() == null || m.getFacility().getId() == null) {
                continue;
            }
            maintenanceByFacility
                    .computeIfAbsent(m.getFacility().getId(), key -> new ArrayList<>())
                    .add(m);
        }

        List<FacilityStatusDTO> statuses = new ArrayList<>();
        int availableCount = 0;
        int reservedCount = 0;
        int inUseCount = 0;
        int maintenanceCount = 0;
        int unavailableCount = 0;

        for (Facility facility : facilities) {
            List<Reservation> reservations =
                    reservationsByFacility.getOrDefault(facility.getId(), List.of());
            List<Maintenance> maintenance =
                    maintenanceByFacility.getOrDefault(facility.getId(), List.of());

            boolean manuallyUnavailable = !facility.isAvailable()
                    || isUnavailableStatus(facility.getStatus());

            List<Maintenance> overlappingMaintenance = maintenance.stream()
                    .filter(m -> m.getStatus() == Maintenance.Status.SCHEDULED
                            || m.getStatus() == Maintenance.Status.IN_PROGRESS)
                    .filter(m -> m.getStartDate() != null && m.getEndDate() != null)
                    .filter(m -> m.getStartDate().isBefore(rangeEnd)
                            && m.getEndDate().isAfter(rangeStart))
                    .sorted(Comparator.comparing(Maintenance::getStartDate))
                    .toList();

            List<Reservation> approved = reservations.stream()
                    .filter(this::isApprovedBooking)
                    .filter(r -> r.getEndTime() != null && r.getEndTime().isAfter(now))
                    .sorted(Comparator.comparing(Reservation::getStartTime))
                    .toList();

            Optional<Reservation> activeNow = approved.stream()
                    .filter(r -> (r.isCheckedIn() && r.getEndTime().isAfter(now))
                            || (!r.getStartTime().isAfter(now) && r.getEndTime().isAfter(now)))
                    .findFirst();

            boolean windowContainsNow = !now.isBefore(rangeStart) && now.isBefore(rangeEnd);

            List<Reservation> overlappingApproved = approved.stream()
                    .filter(r -> r.getStartTime().isBefore(rangeEnd)
                            && r.getEndTime().isAfter(rangeStart))
                    .toList();

            String currentStatus;
            if (manuallyUnavailable) {
                currentStatus = UNAVAILABLE;
            } else if (!overlappingMaintenance.isEmpty()) {
                currentStatus = UNDER_MAINTENANCE;
            } else if (activeNow.isPresent() && windowContainsNow) {
                currentStatus = IN_USE;
            } else if (!overlappingApproved.isEmpty()) {
                currentStatus = RESERVED;
            } else {
                currentStatus = AVAILABLE;
            }

            Reservation next = null;
            if (activeNow.isPresent() && windowContainsNow) {
                next = activeNow.get();
            } else if (!overlappingApproved.isEmpty()) {
                next = overlappingApproved.get(0);
            } else {
                next = approved.stream()
                        .filter(r -> r.getStartTime() != null && r.getStartTime().isAfter(now))
                        .findFirst()
                        .orElse(null);
            }

            FacilityStatusDTO dto = FacilityStatusDTO.fromFacility(facility);
            dto.setCurrentStatus(currentStatus);
            dto.setStatusLabel(labelFor(currentStatus));
            dto.setActiveReservation(activeNow.map(ReservationResponseDTO::fromEntity).orElse(null));
            dto.setNextReservation(next == null
                    ? null
                    : ReservationResponseDTO.fromEntity(next));
            if (!overlappingMaintenance.isEmpty()) {
                dto.setMaintenanceNote(overlappingMaintenance.get(0).getDescription());
            }

            statuses.add(dto);
            switch (currentStatus) {
                case AVAILABLE -> availableCount++;
                case RESERVED -> reservedCount++;
                case IN_USE -> inUseCount++;
                case UNDER_MAINTENANCE -> maintenanceCount++;
                default -> unavailableCount++;
            }
        }

        Map<String, Object> result = new HashMap<>();
        result.put("date", targetDate.toString());
        result.put("realtime", realtime);
        result.put("windowStart", windowStart.toString());
        result.put("windowEnd", windowEnd.toString());
        result.put("totalRooms", statuses.size());
        result.put("availableRooms", availableCount);
        result.put("reservedRooms", reservedCount);
        result.put("inUseRooms", inUseCount);
        result.put("maintenanceRooms", maintenanceCount);
        result.put("unavailableRooms", unavailableCount);
        result.put("facilities", statuses);
        return result;
    }

    private boolean isApprovedBooking(Reservation reservation) {
        return reservation.getStatus() == Reservation.Status.APPROVED
                || reservation.getStatus() == Reservation.Status.CHECKED_IN;
    }

    private boolean isUnavailableStatus(String status) {
        if (status == null) {
            return false;
        }
        String normalized = status.trim().toUpperCase();
        return normalized.equals("UNAVAILABLE")
                || normalized.equals("DISABLED")
                || normalized.equals("ARCHIVED");
    }

    private String labelFor(String status) {
        return switch (status) {
            case RESERVED -> "Reserved";
            case IN_USE -> "Currently In Use";
            case UNDER_MAINTENANCE -> "Under Maintenance";
            case UNAVAILABLE -> "Unavailable";
            default -> "Available";
        };
    }
}
