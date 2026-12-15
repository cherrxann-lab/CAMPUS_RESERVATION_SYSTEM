package com.campus.reservation.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.campus.reservation.dto.ReservationRequestDTO;
import com.campus.reservation.dto.ReservationResponseDTO;
import com.campus.reservation.exception.ForbiddenException;
import com.campus.reservation.model.Reservation;
import com.campus.reservation.model.User;
import com.campus.reservation.security.UserPrincipal;
import com.campus.reservation.service.ReservationService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;

/**
 * The acting user always comes from the authenticated session, never from a
 * request parameter. Role rules live in SecurityConfig.
 */
@RestController
@RequestMapping("/api/reservations")
public class ReservationController {

    private final ReservationService reservationService;

    public ReservationController(ReservationService reservationService) {
        this.reservationService = reservationService;
    }

    /** Admin: every reservation in the system. */
    @GetMapping
    public List<ReservationResponseDTO> getAllReservations() {
        return toDtos(reservationService.getAll());
    }

    /** The signed-in user's own reservations. */
    @GetMapping("/mine")
    public List<ReservationResponseDTO> getMyReservations(
            @AuthenticationPrincipal UserPrincipal principal) {

        return toDtos(reservationService.getByUser(principal.getId()));
    }

    /** Admin: the review queue. */
    @GetMapping("/pending")
    public List<ReservationResponseDTO> getPendingReservations() {
        return toDtos(reservationService.getByStatus(Reservation.Status.PENDING));
    }

    /**
     * Admin can read any user's reservations; a student may read only their
     * own. Anything else is a 403 rather than a silent empty list.
     */
    @GetMapping("/user/{userId}")
    public List<ReservationResponseDTO> getReservationsForUser(
            @PathVariable Long userId,
            @AuthenticationPrincipal UserPrincipal principal) {

        if (principal.getRole() != User.Role.ADMIN
                && !principal.getId().equals(userId)) {
            throw new ForbiddenException(
                    "You can only view your own reservations.");
        }

        return toDtos(reservationService.getByUser(userId));
    }

    /** Admin: reservations for one facility. */
    @GetMapping("/facility/{facilityId}")
    public List<ReservationResponseDTO> getReservationsForFacility(
            @PathVariable Long facilityId) {

        return toDtos(reservationService.getByFacility(facilityId));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ReservationResponseDTO createReservation(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody ReservationRequestDTO request) {

        return ReservationResponseDTO.fromEntity(
                reservationService.createReservation(
                        principal.getId(),
                        request.getFacilityId(),
                        request.getStartTime(),
                        request.getEndTime(),
                        request.getPurpose()
                )
        );
    }

    @PostMapping("/{id}/approve")
    public ReservationResponseDTO approveReservation(@PathVariable Long id) {
        return ReservationResponseDTO.fromEntity(
                reservationService.approveReservation(id));
    }

    @PostMapping("/{id}/reject")
    public ReservationResponseDTO rejectReservation(
            @PathVariable Long id,
            @Valid @RequestBody RejectionRequest request) {

        return ReservationResponseDTO.fromEntity(
                reservationService.rejectReservation(id, request.getReason()));
    }

    @PostMapping("/{id}/cancel")
    public ReservationResponseDTO cancelReservation(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody(required = false) CancellationRequest request) {

        String reason = (request == null) ? null : request.getReason();

        return ReservationResponseDTO.fromEntity(
                reservationService.cancel(
                        id,
                        principal.getId(),
                        reason));
    }

    @PostMapping("/{id}/checkin")
    public ReservationResponseDTO checkIn(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal) {

        boolean isAdmin = principal.getRole()
                == com.campus.reservation.model.User.Role.ADMIN;
        return ReservationResponseDTO.fromEntity(
                reservationService.checkIn(id, principal.getId(), isAdmin));
    }

    @PostMapping("/recurring")
    @ResponseStatus(HttpStatus.CREATED)
    public List<ReservationResponseDTO> createRecurring(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody RecurringRequest request) {

        List<Reservation> created = reservationService.createRecurring(
                principal.getId(),
                request.getFacilityId(),
                request.getStartTime(),
                request.getEndTime(),
                request.getPurpose(),
                request.getRecurrenceRule(),
                request.getUntil());

        return created.stream()
                .map(ReservationResponseDTO::fromEntity)
                .toList();
    }

    public static class RecurringRequest {

        @jakarta.validation.constraints.NotNull
        private Long facilityId;
        @jakarta.validation.constraints.NotNull
        private java.time.LocalDateTime startTime;
        @jakarta.validation.constraints.NotNull
        private java.time.LocalDateTime endTime;
        @jakarta.validation.constraints.NotBlank
        private String purpose;
        private String recurrenceRule;
        @jakarta.validation.constraints.NotNull
        private java.time.LocalDateTime until;

        public Long getFacilityId() { return facilityId; }
        public void setFacilityId(Long facilityId) { this.facilityId = facilityId; }
        public java.time.LocalDateTime getStartTime() { return startTime; }
        public void setStartTime(java.time.LocalDateTime startTime) { this.startTime = startTime; }
        public java.time.LocalDateTime getEndTime() { return endTime; }
        public void setEndTime(java.time.LocalDateTime endTime) { this.endTime = endTime; }
        public String getPurpose() { return purpose; }
        public void setPurpose(String purpose) { this.purpose = purpose; }
        public String getRecurrenceRule() { return recurrenceRule; }
        public void setRecurrenceRule(String recurrenceRule) { this.recurrenceRule = recurrenceRule; }
        public java.time.LocalDateTime getUntil() { return until; }
        public void setUntil(java.time.LocalDateTime until) { this.until = until; }
    }

    private static List<ReservationResponseDTO> toDtos(List<Reservation> reservations) {
        return reservations.stream()
                .map(ReservationResponseDTO::fromEntity)
                .toList();
    }

    public static class RejectionRequest {

        @NotBlank(message = "A rejection reason is required")
        private String reason;

        public String getReason() {
            return reason;
        }

        public void setReason(String reason) {
            this.reason = reason;
        }
    }

    public static class CancellationRequest {

        @NotBlank(message = "A cancellation reason is required")
        private String reason;

        public String getReason() {
            return reason;
        }

        public void setReason(String reason) {
            this.reason = reason;
        }
    }
}
