package com.campus.reservation.controller;

import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.campus.reservation.model.User;
import com.campus.reservation.service.ReservationService;
import com.campus.reservation.service.UserService;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final ReservationService reservationService;
    private final UserService userService;

    public AdminController(
            ReservationService reservationService,
            UserService userService) {
        this.reservationService = reservationService;
        this.userService = userService;
    }

    @GetMapping("/analytics")
    public Map<String, Object> analytics() {
        return reservationService.analytics();
    }

    @PutMapping("/users/{id}/promote")
    public com.campus.reservation.dto.UserResponseDTO promote(
            @PathVariable Long id) {
        return com.campus.reservation.dto.UserResponseDTO.fromEntity(
                userService.promoteToAdmin(id));
    }

    @PutMapping("/users/{id}/role")
    public com.campus.reservation.dto.UserResponseDTO setRole(
            @PathVariable Long id,
            @org.springframework.web.bind.annotation.RequestBody Map<String, String> body) {
        User.Role role = User.Role.valueOf(body.get("role"));
        return com.campus.reservation.dto.UserResponseDTO.fromEntity(
                userService.setRole(id, role));
    }
}
