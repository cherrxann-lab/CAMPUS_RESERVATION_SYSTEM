package com.campus.reservation.service;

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

        if (startTime == null || endTime == null
                || !endTime.isAfter(startTime)) {
            throw new IllegalArgumentException(
                    "End time must be after start time.");
        }

        if (!startTime.isAfter(LocalDateTime.now())) {
            throw new IllegalArgumentException(
                    "Reservation start time must be in the future.");
        }

        if (purpose == null || purpose.isBlank()) {
            throw new IllegalArgumentException(
                    "Reservation purpose is required.");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User", "id", userId));

        // Row lock: serializes concurrent bookings for the same facility so the
        // conflict check below cannot be raced by another request.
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
        reservation.setPurpose(purpose);
        reservation.setStatus(Reservation.Status.PENDING);

        return reservationRepository.save(reservation);
    }

    /** Callers must already be authorized as ADMIN (see SecurityConfig). */
    @Transactional
    public Reservation approveReservation(Long reservationId) {

        Reservation reservation = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Reservation", "id", reservationId));

        if (reservation.getStatus() != Reservation.Status.PENDING) {
            throw new IllegalArgumentException(
                    "Only pending reservations can be approved.");
        }

        // Lock the facility row before re-checking conflicts.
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

    /** Callers must already be authorized as ADMIN (see SecurityConfig). */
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

        reservation.setStatus(Reservation.Status.REJECTED);
        reservation.setDecisionReason(reason.trim());

        return reservationRepository.save(reservation);
    }

    @Transactional
    public Reservation cancel(Long reservationId, Long userId) {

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
