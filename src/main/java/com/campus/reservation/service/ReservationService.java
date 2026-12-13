
package com.campus.reservation.service;

import java.time.Duration;
import java.time.LocalDateTime;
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
import com.campus.reservation.repository.ReservationRepository;
import com.campus.reservation.repository.UserRepository;

@Service
public class ReservationService {

    private static final int MAX_ACTIVE_RESERVATIONS = 3;
    private static final int MAX_ADVANCE_DAYS = 30;
    private static final int MAX_RESERVATION_HOURS = 4;
    private static final int MAX_REASON_LENGTH = 1000;

    private final ReservationRepository reservationRepository;
    private final UserRepository userRepository;
    private final FacilityRepository facilityRepository;

    public ReservationService(
            ReservationRepository reservationRepository,
            UserRepository userRepository,
            FacilityRepository facilityRepository) {
        this.reservationRepository = reservationRepository;
        this.userRepository = userRepository;
        this.facilityRepository = facilityRepository;
    }

    @Transactional
    public Reservation createReservation(
            Long userId,
            Long facilityId,
            LocalDateTime startTime,
            LocalDateTime endTime,
            String purpose) {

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

        if (startTime.isAfter(now.plusDays(MAX_ADVANCE_DAYS))) {
            throw new IllegalArgumentException(
                    "Reservations can only be made up to 30 days in advance.");
        }

        Duration duration = Duration.between(startTime, endTime);

        if (duration.compareTo(Duration.ofHours(MAX_RESERVATION_HOURS)) > 0) {
            throw new IllegalArgumentException(
                    "A reservation cannot exceed 4 hours.");
        }

        if (purpose == null || purpose.isBlank()) {
            throw new IllegalArgumentException(
                    "Reservation purpose is required.");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User", "id", userId));

        if (user.getRole() != User.Role.FACULTY) {
            throw new ForbiddenException(
                    "Only faculty members can create reservations.");
        }

        long activeReservations =
                reservationRepository.countActiveReservationsByUserId(userId);

        if (activeReservations >= MAX_ACTIVE_RESERVATIONS) {
            throw new IllegalArgumentException(
                    "You can only have 3 active reservations at a time.");
        }

        // Lock the facility before checking for overlapping reservations.
        Facility facility = facilityRepository.findByIdForUpdate(facilityId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Facility", "id", facilityId));

        if (!facility.isAvailable()) {
            throw new IllegalArgumentException(
                    "This facility is not currently available.");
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
        reservation.setStatus(Reservation.Status.PENDING);

        return reservationRepository.save(reservation);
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

        return reservationRepository.save(reservation);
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

        return reservationRepository.save(reservation);
    }

    @Transactional
    public Reservation cancel(
            Long reservationId,
            Long userId,
            String reason) {

        if (reason == null || reason.isBlank()) {
            throw new IllegalArgumentException(
                    "A cancellation reason is required.");
        }

        String trimmedReason = reason.trim();

        if (trimmedReason.length() > MAX_REASON_LENGTH) {
            throw new IllegalArgumentException(
                    "Cancellation reason must be 1000 characters or fewer.");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User", "id", userId));

        if (user.getRole() != User.Role.FACULTY) {
            throw new ForbiddenException(
                    "Only faculty members can cancel reservations.");
        }

        Reservation reservation = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Reservation", "id", reservationId));

        if (!reservation.getUser().getId().equals(userId)) {
            throw new ForbiddenException(
                    "You can only cancel your own reservations.");
        }

        if (!reservation.getStartTime().isAfter(LocalDateTime.now())) {
            throw new IllegalArgumentException(
                    "Reservations that have already started cannot be cancelled.");
        }

        if (reservation.getStatus() != Reservation.Status.PENDING
                && reservation.getStatus() != Reservation.Status.APPROVED) {
            throw new IllegalArgumentException(
                    "This reservation can no longer be cancelled.");
        }

        reservation.setStatus(Reservation.Status.CANCELLED);
        reservation.setCancellationReason(trimmedReason);

        return reservationRepository.save(reservation);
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
