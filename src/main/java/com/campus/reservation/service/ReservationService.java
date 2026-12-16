
package com.campus.reservation.service;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.campus.reservation.exception.ForbiddenException;
import com.campus.reservation.exception.ReservationConflictException;
import com.campus.reservation.exception.ResourceNotFoundException;
import com.campus.reservation.model.Facility;
import com.campus.reservation.model.Reservation;
import com.campus.reservation.model.User;
import com.campus.reservation.repository.FacilityRepository;
import com.campus.reservation.repository.MaintenanceRepository;
import com.campus.reservation.model.SystemSettings;
import com.campus.reservation.repository.ReservationRepository;
import com.campus.reservation.service.SystemSettingsService;
import com.campus.reservation.repository.UserRepository;
import com.campus.reservation.service.NotificationService;

@Service
public class ReservationService {

    private static final int MAX_ACTIVE_RESERVATIONS = 3;
    private static final int MAX_ADVANCE_DAYS = 30;
    private static final int MAX_RESERVATION_HOURS = 4;
    private static final int MAX_REASON_LENGTH = 1000;
    private static final int MAX_ATTENDEES = 60;

    private final ReservationRepository reservationRepository;
    private final UserRepository userRepository;
    private final FacilityRepository facilityRepository;
    private final NotificationService notificationService;
    private final MaintenanceRepository maintenanceRepository;
    private final SystemSettingsService systemSettingsService;

    @org.springframework.beans.factory.annotation.Value("${app.policy.max-hours-per-day:8}")
    private int maxHoursPerDay = 8;

    @org.springframework.beans.factory.annotation.Value("${app.policy.max-hours-per-week:20}")
    private int maxHoursPerWeek = 20;

    @org.springframework.beans.factory.annotation.Value("${app.policy.advance-booking-days:90}")
    private int advanceBookingDays = 90;

    @org.springframework.beans.factory.annotation.Value("${app.policy.min-lead-minutes:0}")
    private int minLeadMinutes = 0;

    public ReservationService(
            ReservationRepository reservationRepository,
            UserRepository userRepository,
            FacilityRepository facilityRepository,
            NotificationService notificationService,
            MaintenanceRepository maintenanceRepository,
            SystemSettingsService systemSettingsService) {
        this.reservationRepository = reservationRepository;
        this.userRepository = userRepository;
        this.facilityRepository = facilityRepository;
        this.notificationService = notificationService;
        this.maintenanceRepository = maintenanceRepository;
        this.systemSettingsService = systemSettingsService;
    }

    @Transactional
    public Reservation createReservation(
            Long userId,
            Long facilityId,
            LocalDateTime startTime,
            LocalDateTime endTime,
            String purpose) {
        return createReservation(userId, facilityId, startTime, endTime, purpose, 1);
    }

    @Transactional
    public Reservation createReservation(
            Long userId,
            Long facilityId,
            LocalDateTime startTime,
            LocalDateTime endTime,
            String purpose,
            Integer attendees) {

        LocalDateTime now = LocalDateTime.now();

        if (startTime == null || endTime == null
                || !endTime.isAfter(startTime)) {
            throw new IllegalArgumentException(
                    "End time must be after start time.");
        }

        if (!startTime.isAfter(now)) {
            throw new IllegalArgumentException(
                    "Reservation start time must be in the future.");
        }

        SystemSettings settings = (systemSettingsService == null)
                ? new SystemSettings() : systemSettingsService.get();
        if (settings == null) settings = new SystemSettings();

        if (startTime.isAfter(now.plusDays(settings.getAdvanceBookingDays()))) {
            throw new IllegalArgumentException(
                    "Reservations can only be made up to " + settings.getAdvanceBookingDays()
                            + " days in advance.");
        }

        Duration duration = Duration.between(startTime, endTime);

        if (duration.compareTo(Duration.ofHours(settings.getMaxReservationHours())) > 0) {
            throw new IllegalArgumentException(
                    "A reservation cannot exceed " + settings.getMaxReservationHours()
                            + " hours.");
        }

        if (purpose == null || purpose.isBlank()) {
            throw new IllegalArgumentException(
                    "Reservation purpose is required.");
        }

        // Policy: advance booking window from settings.
        if (startTime.isAfter(LocalDateTime.now().plusDays(settings.getAdvanceBookingDays()))) {
            throw new IllegalArgumentException(
                    "Booking is too far in advance (max "
                            + settings.getAdvanceBookingDays() + " days).");
        }
        if (settings.getMinLeadMinutes() > 0
                && startTime.isBefore(LocalDateTime.now().plusMinutes(settings.getMinLeadMinutes()))) {
            throw new IllegalArgumentException(
                    "Booking must be made at least " + settings.getMinLeadMinutes()
                            + " minutes in advance.");
        }

        // Policy: quota enforcement (hours per day / week).
        double durationHours = Duration.between(startTime, endTime).toMinutes() / 60.0;
        List<Reservation> existing = reservationRepository.findByUserId(userId);
        if (existing == null) {
            existing = List.of();
        }
        double dayHours = existing.stream()
                .filter(r -> r.getStatus() == Reservation.Status.PENDING
                        || r.getStatus() == Reservation.Status.APPROVED)
                .filter(r -> r.getStartTime().toLocalDate()
                        .equals(startTime.toLocalDate()))
                .mapToLong(r -> Duration.between(
                        r.getStartTime(), r.getEndTime()).toMinutes())
                .sum() / 60.0;
        if (dayHours + durationHours > settings.getMaxHoursPerDay()) {
            throw new IllegalArgumentException(
                    "Daily booking quota exceeded (max " + settings.getMaxHoursPerDay()
                            + " hours per day).");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User", "id", userId));

        // Any signed-in user may request a reservation; role-based
        // restrictions are enforced by the security layer.

        long activeReservations =
                reservationRepository.countActiveReservationsByUserId(userId);

        if (activeReservations >= settings.getMaxActiveReservations()) {
            throw new IllegalArgumentException(
                    "You can only have " + settings.getMaxActiveReservations()
                            + " active reservations at a time.");
        }

        // Lock the facility before checking for overlapping reservations.
        Facility facility = facilityRepository.findByIdForUpdate(facilityId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Facility", "id", facilityId));

        if (!facility.isAvailable()) {
            throw new IllegalArgumentException(
                    "This facility is not currently available.");
        }

        if (facility.getStatus() != null) {
            String facilityStatus = facility.getStatus().trim().toUpperCase();
            if (facilityStatus.equals("UNAVAILABLE")
                    || facilityStatus.equals("DISABLED")
                    || facilityStatus.equals("ARCHIVED")) {
                throw new IllegalArgumentException(
                        "This facility is currently " + facilityStatus.toLowerCase()
                                + ".");
            }
        }

        if (maintenanceRepository != null
                && !maintenanceRepository.findConflicts(
                        facilityId, startTime, endTime).isEmpty()) {
            throw new IllegalArgumentException(
                    "This facility is under maintenance during that time.");
        }

        if (attendees != null && attendees > MAX_ATTENDEES) {
            throw new IllegalArgumentException(
                    "Attendees cannot be more than " + MAX_ATTENDEES + ".");
        }

        if (attendees != null && facility.getCapacity() != null
                && attendees > facility.getCapacity()) {
            throw new IllegalArgumentException(
                    "Attendees exceed facility capacity.");
        }

        boolean conflict = !reservationRepository.findConflicts(
                facilityId, startTime, endTime).isEmpty();

        if (conflict) {
            throw new ReservationConflictException(
                    "This facility already has a pending or approved reservation "
                    + "during that time.");
        }

        Reservation reservation = new Reservation();
        reservation.setUser(user);
        reservation.setFacility(facility);
        reservation.setStartTime(startTime);
        reservation.setEndTime(endTime);
        reservation.setPurpose(purpose.trim());
        reservation.setAttendees(attendees == null ? 1 : attendees);
        reservation.setStatus(Reservation.Status.PENDING);

        Reservation saved = reservationRepository.save(reservation);
        try {
            notificationService.create(
                    userId,
                    com.campus.reservation.model.Notification.Type.BOOKING_CREATED,
                    "Your booking for " + facility.getName()
                            + " was submitted and is pending approval.",
                    saved.getId());
        } catch (Exception ignored) {
        }
        return saved;
    }

    /** Only ADMIN can approve reservations through the secured controller. */
    @Transactional
    public Reservation approveReservation(Long reservationId) {

        Reservation reservation = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Reservation", "id", reservationId));

        if (reservation.getStatus() != Reservation.Status.PENDING) {
            throw new IllegalArgumentException(
                    "Only pending reservations can be approved.");
        }

        Facility facility = facilityRepository.findByIdForUpdate(
                reservation.getFacility().getId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Facility", "id", reservation.getFacility().getId()));

        if (!facility.isAvailable()) {
            throw new IllegalArgumentException(
                    "This facility is not available.");
        }

        if (maintenanceRepository != null
                && !maintenanceRepository.findConflicts(
                        facility.getId(),
                        reservation.getStartTime(),
                        reservation.getEndTime()).isEmpty()) {
            throw new IllegalArgumentException(
                    "This facility is under maintenance during that time.");
        }

        boolean conflict = reservationRepository.findConflicts(
                facility.getId(),
                reservation.getStartTime(),
                reservation.getEndTime()
        ).stream()
                .anyMatch(r -> !r.getId().equals(reservationId));

        if (conflict) {
            throw new ReservationConflictException(
                    "This time slot conflicts with another pending or approved reservation.");
        }

        reservation.setStatus(Reservation.Status.APPROVED);

        Reservation saved = reservationRepository.save(reservation);
        try {
            notificationService.create(
                    saved.getUser().getId(),
                    com.campus.reservation.model.Notification.Type.BOOKING_APPROVED,
                    "Your booking for " + facility.getName() + " was approved.",
                    saved.getId());
        } catch (Exception ignored) {
        }
        return saved;
    }

    /** Only ADMIN can reject reservations through the secured controller. */
    @Transactional
    public Reservation rejectReservation(
            Long reservationId,
            String reason) {

        Reservation reservation = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Reservation", "id", reservationId));

        if (reservation.getStatus() != Reservation.Status.PENDING) {
            throw new IllegalArgumentException(
                    "Only pending reservations can be rejected.");
        }

        if (reason == null || reason.isBlank()) {
            throw new IllegalArgumentException(
                    "Please provide a reason for rejection.");
        }

        if (reason.trim().length() > MAX_REASON_LENGTH) {
            throw new IllegalArgumentException(
                    "Rejection reason must be 1000 characters or fewer.");
        }

        reservation.setStatus(Reservation.Status.REJECTED);
        reservation.setDecisionReason(reason.trim());

        Reservation saved = reservationRepository.save(reservation);
        try {
            notificationService.create(
                    saved.getUser().getId(),
                    com.campus.reservation.model.Notification.Type.BOOKING_REJECTED,
                    "Your booking for " + saved.getFacility().getName()
                            + " was rejected: " + reason.trim(),
                    saved.getId());
        } catch (Exception ignored) {
        }
        return saved;
    }

    @Transactional
    public Reservation requestChanges(Long reservationId, String instructions) {
        Reservation reservation = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Reservation", "id", reservationId));

        if (reservation.getStatus() != Reservation.Status.PENDING) {
            throw new IllegalArgumentException(
                    "Only pending reservations can request changes.");
        }

        if (instructions == null || instructions.isBlank()) {
            throw new IllegalArgumentException(
                    "Please provide instructions for the requested changes.");
        }

        reservation.setStatus(Reservation.Status.CHANGES_REQUESTED);
        reservation.setChangeRequest(instructions.trim());

        Reservation saved = reservationRepository.save(reservation);
        try {
            notificationService.create(
                    saved.getUser().getId(),
                    com.campus.reservation.model.Notification.Type.BOOKING_CHANGES_REQUESTED,
                    "Your booking for " + saved.getFacility().getName()
                            + " requires changes: " + instructions.trim(),
                    saved.getId());
        } catch (Exception ignored) {
        }
        return saved;
    }

    @Transactional
    public Reservation editReservation(
            Long reservationId,
            Long facilityId,
            LocalDateTime startTime,
            LocalDateTime endTime,
            String purpose,
            Integer attendees) {

        Reservation reservation = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Reservation", "id", reservationId));

        if (reservation.getStatus() == Reservation.Status.CANCELLED
                || reservation.getStatus() == Reservation.Status.REJECTED
                || reservation.getStatus() == Reservation.Status.COMPLETED
                || reservation.getStatus() == Reservation.Status.NO_SHOW) {
            throw new IllegalArgumentException(
                    "This reservation can no longer be edited.");
        }

        if (startTime == null || endTime == null
                || !endTime.isAfter(startTime)) {
            throw new IllegalArgumentException(
                    "End time must be after start time.");
        }

        Long fid = facilityId == null ? reservation.getFacility().getId() : facilityId;
        Facility facility = facilityRepository.findByIdForUpdate(fid)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Facility", "id", fid));

        boolean conflict = reservationRepository.findConflicts(
                fid, startTime, endTime).stream()
                .anyMatch(r -> !r.getId().equals(reservationId));

        if (conflict) {
            throw new ReservationConflictException(
                    "This time slot conflicts with another reservation.");
        }

        if (maintenanceRepository != null
                && !maintenanceRepository.findConflicts(fid, startTime, endTime).isEmpty()) {
            throw new IllegalArgumentException(
                    "This facility is under maintenance during that time.");
        }

        if (attendees != null && attendees > MAX_ATTENDEES) {
            throw new IllegalArgumentException(
                    "Attendees cannot be more than " + MAX_ATTENDEES + ".");
        }

        reservation.setFacility(facility);
        reservation.setStartTime(startTime);
        reservation.setEndTime(endTime);
        if (purpose != null && !purpose.isBlank()) {
            reservation.setPurpose(purpose.trim());
        }
        if (attendees != null) {
            reservation.setAttendees(attendees);
        }
        return reservationRepository.save(reservation);
    }

    @Transactional
    public Reservation checkOut(Long reservationId) {
        Reservation reservation = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Reservation", "id", reservationId));

        reservation.setStatus(Reservation.Status.COMPLETED);
        reservation.setCheckedOutAt(LocalDateTime.now());
        return reservationRepository.save(reservation);
    }

    @Transactional
    public Reservation markNoShow(Long reservationId) {
        Reservation reservation = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Reservation", "id", reservationId));
        reservation.setStatus(Reservation.Status.NO_SHOW);
        Reservation saved = reservationRepository.save(reservation);
        try {
            notificationService.create(
                    saved.getUser().getId(),
                    com.campus.reservation.model.Notification.Type.NO_SHOW_RELEASED,
                    "Your booking for " + saved.getFacility().getName()
                            + " was marked as no-show.",
                    saved.getId());
        } catch (Exception ignored) {
        }
        return saved;
    }

    @Transactional
    public Reservation cancel(
            Long reservationId,
            Long userId,
            String reason) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User", "id", userId));

        Reservation reservation = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Reservation", "id", reservationId));

        if (!reservation.getUser().getId().equals(userId)) {
            throw new ForbiddenException(
                    "You can only cancel your own reservations.");
        }

        // Any signed-in owner may cancel their own reservation.

        if (!reservation.getStartTime().isAfter(LocalDateTime.now())) {
            throw new IllegalArgumentException(
                    "Reservations that have already started cannot be cancelled.");
        }

        if (reservation.getStatus() != Reservation.Status.PENDING
                && reservation.getStatus() != Reservation.Status.APPROVED) {
            throw new IllegalArgumentException(
                    "This reservation can no longer be cancelled.");
        }

        if (reason == null || reason.isBlank()) {
            throw new IllegalArgumentException(
                    "A cancellation reason is required.");
        }

        String trimmedReason = reason.trim();

        if (trimmedReason.length() > MAX_REASON_LENGTH) {
            throw new IllegalArgumentException(
                    "Cancellation reason must be 1000 characters or fewer.");
        }

        reservation.setStatus(Reservation.Status.CANCELLED);
        reservation.setCancellationReason(trimmedReason);

        Reservation saved = reservationRepository.save(reservation);
        try {
            notificationService.create(
                    saved.getUser().getId(),
                    com.campus.reservation.model.Notification.Type.BOOKING_CANCELLED,
                    "Your booking for " + saved.getFacility().getName() + " was cancelled.",
                    saved.getId());
        } catch (Exception ignored) {
        }
        return saved;
    }

    @Transactional
    public Reservation adminCancel(Long reservationId, String reason) {
        Reservation reservation = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Reservation", "id", reservationId));

        if (reservation.getStatus() == Reservation.Status.CANCELLED
                || reservation.getStatus() == Reservation.Status.COMPLETED
                || reservation.getStatus() == Reservation.Status.NO_SHOW) {
            throw new IllegalArgumentException(
                    "This reservation can no longer be cancelled.");
        }

        reservation.setStatus(Reservation.Status.CANCELLED);
        reservation.setCancellationReason(reason == null ? "Cancelled by administrator." : reason);
        Reservation saved = reservationRepository.save(reservation);
        try {
            notificationService.create(
                    saved.getUser().getId(),
                    com.campus.reservation.model.Notification.Type.BOOKING_CANCELLED,
                    "Your booking for " + saved.getFacility().getName()
                            + " was cancelled by an administrator.",
                    saved.getId());
        } catch (Exception ignored) {
        }
        return saved;
    }

    @Transactional
    public Reservation checkIn(Long reservationId, Long userId, boolean isAdmin) {

        Reservation reservation = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Reservation", "id", reservationId));

        if (!isAdmin && !reservation.getUser().getId().equals(userId)) {
            throw new ForbiddenException(
                    "You can only check in to your own reservations.");
        }

        if (reservation.getStatus() != Reservation.Status.APPROVED) {
            throw new IllegalArgumentException(
                    "Only approved reservations can be checked in.");
        }

        reservation.setCheckedIn(true);
        reservation.setCheckedInAt(LocalDateTime.now());
        reservation.setStatus(Reservation.Status.CHECKED_IN);

        Reservation saved = reservationRepository.save(reservation);
        try {
            notificationService.create(
                    saved.getUser().getId(),
                    com.campus.reservation.model.Notification.Type.CHECK_IN_REMINDER,
                    "You checked in to " + saved.getFacility().getName() + ".",
                    saved.getId());
        } catch (Exception ignored) {
        }
        return saved;
    }

    /** Releases approved reservations that started and were never checked in. */
    @Transactional
    @org.springframework.scheduling.annotation.Scheduled(fixedRate = 300000)
    public void releaseNoShows() {
        int grace = 15;
        try {
            grace = systemSettingsService.get().getNoShowGraceMinutes();
        } catch (Exception ignored) {
        }
        LocalDateTime cutoff = LocalDateTime.now().minusMinutes(grace);
        for (Reservation r : reservationRepository.findAll()) {
            if (r.getStatus() == Reservation.Status.APPROVED
                    && !r.isCheckedIn()
                    && r.getStartTime().isBefore(cutoff)) {
                r.setStatus(Reservation.Status.NO_SHOW);
                reservationRepository.save(r);
                try {
                    notificationService.create(
                            r.getUser().getId(),
                            com.campus.reservation.model.Notification.Type.NO_SHOW_RELEASED,
                            "Your booking for " + r.getFacility().getName()
                                    + " was released due to no-show.",
                            r.getId());
                } catch (Exception ignored) {
                }
            }
        }
    }

    /** Returns the booked (pending/approved) slots for a facility on a date. */
    public List<Reservation> getBookedSlots(Long facilityId, java.time.LocalDate date) {
        if (!facilityRepository.existsById(facilityId)) {
            throw new ResourceNotFoundException("Facility", "id", facilityId);
        }
        List<Reservation> all = reservationRepository.findByFacilityId(facilityId);
        if (all == null) {
            return List.of();
        }
        return all.stream()
                .filter(r -> r.getStatus() == Reservation.Status.PENDING
                        || r.getStatus() == Reservation.Status.APPROVED)
                .filter(r -> r.getStartTime().toLocalDate().equals(date))
                .toList();
    }

    /** Creates a recurring booking series. Returns all created reservations. */
    @Transactional
    public List<Reservation> createRecurring(
            Long userId,
            Long facilityId,
            LocalDateTime startTime,
            LocalDateTime endTime,
            String purpose,
            String rule,
            LocalDateTime until) {

        List<Reservation> created = new ArrayList<>();
        String groupId = java.util.UUID.randomUUID().toString();
        LocalDateTime cursor = startTime;
        LocalDateTime endCursor = endTime;
        java.time.Period step = switch (rule == null ? "NONE" : rule.toUpperCase()) {
            case "DAILY" -> java.time.Period.ofDays(1);
            case "WEEKLY" -> java.time.Period.ofWeeks(1);
            case "MONTHLY" -> java.time.Period.ofMonths(1);
            default -> null;
        };

        while (!cursor.isAfter(until)) {
            Reservation r = createReservation(
                    userId, facilityId, cursor, endCursor, purpose, 1);
            r.setRecurrenceRule(rule == null ? "NONE" : rule.toUpperCase());
            r.setRecurrenceEnd(until);
            r.setRecurrenceGroupId(groupId);
            reservationRepository.save(r);
            created.add(r);

            if (step == null) {
                break;
            }
            cursor = cursor.plusDays(step.getDays()).plusMonths(step.getMonths());
            endCursor = endCursor.plusDays(step.getDays()).plusMonths(step.getMonths());
            if (cursor.isAfter(until)) {
                break;
            }
        }
        return created;
    }

    /** Simple usage analytics for admins. */
    public java.util.Map<String, Object> analytics() {
        List<Reservation> all = reservationRepository.findAll();
        long total = all.size();
        long approved = all.stream()
                .filter(r -> r.getStatus() == Reservation.Status.APPROVED
                        || r.getStatus() == Reservation.Status.CHECKED_IN)
                .count();
        long cancelled = all.stream()
                .filter(r -> r.getStatus() == Reservation.Status.CANCELLED)
                .count();
        long noShow = all.stream()
                .filter(r -> r.getStatus() == Reservation.Status.NO_SHOW)
                .count();
        java.util.Map<String, Object> result = new java.util.HashMap<>();
        result.put("totalReservations", total);
        result.put("approved", approved);
        result.put("cancelled", cancelled);
        result.put("noShow", noShow);
        result.put("facilityCount", facilityRepository.count());
        result.put("userCount", userRepository.count());
        return result;
    }

    public List<Reservation> getByStatus(Reservation.Status status) {
        return reservationRepository.findByStatus(status);
    }

    public List<Reservation> getByUser(Long userId) {

        if (!userRepository.existsById(userId)) {
            throw new ResourceNotFoundException("User", "id", userId);
        }

        return reservationRepository.findByUserId(userId);
    }

    public List<Reservation> getAll() {
        return reservationRepository.findAll();
    }

    public List<Reservation> getByFacility(Long facilityId) {

        if (!facilityRepository.existsById(facilityId)) {
            throw new ResourceNotFoundException("Facility", "id", facilityId);
        }

        return reservationRepository.findByFacilityId(facilityId);
    }
}
