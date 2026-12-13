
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
import jakarta.validation.constraints.Size;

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

    /** Faculty: their own reservations. */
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

    /** Admin: read any user's reservations. */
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

    /** Faculty: create a reservation. */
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

    /** Admin: approve a pending reservation. */
    @PostMapping("/{id}/approve")
    public ReservationResponseDTO approveReservation(@PathVariable Long id) {
        return ReservationResponseDTO.fromEntity(
                reservationService.approveReservation(id));
    }

    /** Admin: reject a pending reservation with a reason. */
    @PostMapping("/{id}/reject")
    public ReservationResponseDTO rejectReservation(
            @PathVariable Long id,
            @Valid @RequestBody RejectionRequest request) {

        return ReservationResponseDTO.fromEntity(
                reservationService.rejectReservation(id, request.getReason()));
    }

    /** Faculty: cancel their own reservation with a required reason. */
    @PostMapping("/{id}/cancel")
    public ReservationResponseDTO cancelReservation(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CancellationRequest request) {

        return ReservationResponseDTO.fromEntity(
                reservationService.cancel(
                        id,
                        principal.getId(),
                        request.getReason()));
    }

    private static List<ReservationResponseDTO> toDtos(
            List<Reservation> reservations) {

        return reservations.stream()
                .map(ReservationResponseDTO::fromEntity)
                .toList();
    }

    public static class RejectionRequest {

        @NotBlank(message = "A rejection reason is required")
        @Size(max = 1000, message = "Rejection reason must be 1000 characters or fewer")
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
        @Size(max = 1000, message = "Cancellation reason must be 1000 characters or fewer")
        private String reason;

        public String getReason() {
            return reason;
        }

        public void setReason(String reason) {
            this.reason = reason;
        }
    }
}
