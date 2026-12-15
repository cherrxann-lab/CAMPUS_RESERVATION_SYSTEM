package com.campus.reservation.controller;

import java.util.List;
import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.campus.reservation.model.Reservation;
import com.campus.reservation.repository.ReservationRepository;
import com.campus.reservation.repository.UserRepository;
import com.campus.reservation.service.FacilityStatusService;

@RestController
@RequestMapping("/api/admin")
public class AdminDashboardController {

    private final ReservationRepository reservationRepository;
    private final UserRepository userRepository;
    private final FacilityStatusService facilityStatusService;

    public AdminDashboardController(
            ReservationRepository reservationRepository,
            UserRepository userRepository,
            FacilityStatusService facilityStatusService) {
        this.reservationRepository = reservationRepository;
        this.userRepository = userRepository;
        this.facilityStatusService = facilityStatusService;
    }

    @GetMapping("/dashboard")
    public Map<String, Object> dashboard() {
        List<Reservation> reservations = reservationRepository.findAll();
        long total = reservations.size();
        long pending = reservations.stream()
                .filter(r -> r.getStatus() == Reservation.Status.PENDING)
                .count();
        long approved = reservations.stream()
                .filter(r -> r.getStatus() == Reservation.Status.APPROVED)
                .count();
        long rejected = reservations.stream()
                .filter(r -> r.getStatus() == Reservation.Status.REJECTED)
                .count();
        long cancelled = reservations.stream()
                .filter(r -> r.getStatus() == Reservation.Status.CANCELLED)
                .count();

        Map<String, Object> facilityOverview =
                facilityStatusService.getStatusOverview(null, null, null);

        Map<String, Object> result = new java.util.HashMap<>();
        result.put("totalReservations", total);
        result.put("pendingReservations", pending);
        result.put("approvedReservations", approved);
        result.put("rejectedReservations", rejected);
        result.put("cancelledReservations", cancelled);
        result.put("totalUsers", userRepository.count());
        result.put("totalRooms", facilityOverview.get("totalRooms"));
        result.put("availableRooms", facilityOverview.get("availableRooms"));
        result.put("reservedRooms", facilityOverview.get("reservedRooms"));
        result.put("currentlyInUse", facilityOverview.get("inUseRooms"));
        result.put("underMaintenance", facilityOverview.get("maintenanceRooms"));
        result.put("unavailableRooms", facilityOverview.get("unavailableRooms"));
        result.put("maintenanceUnavailable",
                ((Number) facilityOverview.get("maintenanceRooms")).intValue()
                        + ((Number) facilityOverview.get("unavailableRooms")).intValue());
        return result;
    }
}
