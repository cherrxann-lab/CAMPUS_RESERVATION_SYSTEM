package com.campus.reservation.controller;

import java.util.List;
import java.util.Locale;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.campus.reservation.dto.UserResponseDTO;
import com.campus.reservation.model.User;
import com.campus.reservation.security.UserPrincipal;
import com.campus.reservation.service.AuditLogService;
import com.campus.reservation.service.UserService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;
    private final AuditLogService auditLogService;

    public UserController(UserService userService, AuditLogService auditLogService) {
        this.userService = userService;
        this.auditLogService = auditLogService;
    }

    @GetMapping
    public List<UserResponseDTO> getAllUsers() {
        return userService.getAllUsers().stream()
                .map(UserResponseDTO::fromEntity)
                .toList();
    }

    @GetMapping("/{id}")
    public UserResponseDTO getUserById(@PathVariable Long id) {
        return UserResponseDTO.fromEntity(userService.findUserById(id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public UserResponseDTO createUser(
            @Valid @RequestBody AdminUserRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        User.Role role = parseRole(request.getRole());
        boolean active = request.getActive() == null || request.getActive();
        User created = userService.createUser(
                request.getFullName(),
                request.getEmail(),
                request.getPassword(),
                role,
                active);
        try {
            auditLogService.log(principal == null ? null : principal.getId(),
                    "CREATE_USER", "User", created.getId(),
                    created.getEmail() + " (" + created.getRole().name() + ")");
        } catch (Exception ignored) {
        }
        return UserResponseDTO.fromEntity(created);
    }

    @PutMapping("/{id}")
    public UserResponseDTO updateUser(
            @PathVariable Long id,
            @Valid @RequestBody UpdateUserRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        User.Role role = parseRole(request.getRole());
        User updated = userService.updateUser(
                id,
                request.getFullName(),
                request.getEmail(),
                role,
                request.getActive(),
                request.getPassword());
        try {
            auditLogService.log(principal == null ? null : principal.getId(),
                    "UPDATE_USER", "User", id, updated.getEmail());
        } catch (Exception ignored) {
        }
        return UserResponseDTO.fromEntity(updated);
    }

    @PutMapping("/{id}/active")
    public UserResponseDTO setActive(
            @PathVariable Long id,
            @RequestBody java.util.Map<String, Boolean> body) {
        return UserResponseDTO.fromEntity(
                userService.setActive(id, Boolean.TRUE.equals(body.get("active"))));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
    }

    @PostMapping("/faculty")
    @ResponseStatus(HttpStatus.CREATED)
    public UserResponseDTO createFacultyAccount(
            @Valid @RequestBody FacultyAccountRequest request) {

        try {
            User faculty = userService.createFacultyAccount(
                    request.getFullName(),
                    request.getEmail(),
                    request.getPassword());

            return UserResponseDTO.fromEntity(faculty);

        } catch (IllegalArgumentException exception) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    exception.getMessage());
        }
    }

    private User.Role parseRole(String rawRole) {
        if (rawRole == null || rawRole.isBlank()) {
            throw new IllegalArgumentException("Select a valid user role.");
        }
        try {
            return User.Role.valueOf(rawRole.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException ex) {
            throw new IllegalArgumentException("Select a valid user role.");
        }
    }

    public static class AdminUserRequest {

        @NotBlank(message = "Full name is required")
        @Size(max = 255, message = "Full name must be 255 characters or fewer")
        private String fullName;

        @NotBlank(message = "Email is required")
        @Email(message = "Enter a valid email address")
        @Size(max = 255, message = "Email must be 255 characters or fewer")
        private String email;

        @NotBlank(message = "Password is required")
        @Size(min = 8, max = 72, message = "Password must be between 8 and 72 characters")
        private String password;

        @NotBlank(message = "User role is required")
        private String role;

        private Boolean active = Boolean.TRUE;

        public String getFullName() { return fullName; }
        public void setFullName(String fullName) { this.fullName = fullName; }

        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }

        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }

        public String getRole() { return role; }
        public void setRole(String role) { this.role = role; }

        public Boolean getActive() { return active; }
        public void setActive(Boolean active) { this.active = active; }
    }

    public static class UpdateUserRequest {

        @NotBlank(message = "Full name is required")
        @Size(max = 255, message = "Full name must be 255 characters or fewer")
        private String fullName;

        @NotBlank(message = "Email is required")
        @Email(message = "Enter a valid email address")
        @Size(max = 255, message = "Email must be 255 characters or fewer")
        private String email;

        @Size(min = 8, max = 72, message = "Password must be between 8 and 72 characters")
        private String password;

        @NotBlank(message = "User role is required")
        private String role;

        private Boolean active;

        public String getFullName() { return fullName; }
        public void setFullName(String fullName) { this.fullName = fullName; }

        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }

        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }

        public String getRole() { return role; }
        public void setRole(String role) { this.role = role; }

        public Boolean getActive() { return active; }
        public void setActive(Boolean active) { this.active = active; }
    }

    public static class FacultyAccountRequest {

        @NotBlank(message = "Full name is required")
        @Size(max = 255, message = "Full name must be 255 characters or fewer")
        private String fullName;

        @NotBlank(message = "Email is required")
        @Email(message = "Enter a valid email address")
        @Size(max = 255, message = "Email must be 255 characters or fewer")
        private String email;

        @NotBlank(message = "Password is required")
        @Size(min = 8, max = 72, message = "Password must be between 8 and 72 characters")
        private String password;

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

        public String getPassword() {
            return password;
        }

        public void setPassword(String password) {
            this.password = password;
        }
    }
}
