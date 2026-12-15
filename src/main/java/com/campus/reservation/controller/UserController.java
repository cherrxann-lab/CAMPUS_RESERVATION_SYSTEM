
package com.campus.reservation.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.campus.reservation.dto.UserResponseDTO;
import com.campus.reservation.model.User;
import com.campus.reservation.service.UserService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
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

    @org.springframework.web.bind.annotation.PutMapping("/{id}/active")
    public com.campus.reservation.dto.UserResponseDTO setActive(
            @PathVariable Long id,
            @RequestBody java.util.Map<String, Boolean> body) {
        return com.campus.reservation.dto.UserResponseDTO.fromEntity(
                userService.setActive(id, Boolean.TRUE.equals(body.get("active"))));
    }

    @org.springframework.web.bind.annotation.DeleteMapping("/{id}")
    @org.springframework.web.bind.annotation.ResponseStatus(org.springframework.http.HttpStatus.NO_CONTENT)
    public void deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
    }

    @PostMapping("/faculty")
    @org.springframework.web.bind.annotation.ResponseStatus(HttpStatus.CREATED)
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
