package com.campus.reservation.dto;

import java.time.LocalDateTime;

import com.campus.reservation.model.User;

public class UserResponseDTO {

    private Long id;
    private String fullName;
    private String email;
    private User.Role role;
    private boolean active = true;
    private LocalDateTime createdAt;

    public static UserResponseDTO fromEntity(User user) {
        UserResponseDTO dto = of(user.getId(), user.getFullName(), user.getEmail(), user.getRole());
        dto.setActive(user.isActive());
        dto.setCreatedAt(user.getCreatedAt());
        return dto;
    }

    public static UserResponseDTO of(
            Long id,
            String fullName,
            String email,
            User.Role role) {
        UserResponseDTO dto = new UserResponseDTO();
        dto.setId(id);
        dto.setFullName(fullName);
        dto.setEmail(email);
        dto.setRole(role);
        return dto;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public User.Role getRole() {
        return role;
    }

    public void setRole(User.Role role) {
        this.role = role;
    }

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
