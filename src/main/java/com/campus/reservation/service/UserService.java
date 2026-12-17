package com.campus.reservation.service;

import java.util.List;
import java.util.Locale;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.campus.reservation.exception.ConflictException;
import com.campus.reservation.exception.ResourceNotFoundException;
import com.campus.reservation.model.User;
import com.campus.reservation.repository.AuditLogRepository;
import com.campus.reservation.repository.MaintenanceRepository;
import com.campus.reservation.repository.NotificationRepository;
import com.campus.reservation.repository.ReservationRepository;
import com.campus.reservation.repository.UserRepository;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final ProfilePhotoService profilePhotoService;
    private final ReservationRepository reservationRepository;
    private final NotificationRepository notificationRepository;
    private final MaintenanceRepository maintenanceRepository;
    private final AuditLogRepository auditLogRepository;

    public UserService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            ProfilePhotoService profilePhotoService,
            ReservationRepository reservationRepository,
            NotificationRepository notificationRepository,
            MaintenanceRepository maintenanceRepository,
            AuditLogRepository auditLogRepository) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.profilePhotoService = profilePhotoService;
        this.reservationRepository = reservationRepository;
        this.notificationRepository = notificationRepository;
        this.maintenanceRepository = maintenanceRepository;
        this.auditLogRepository = auditLogRepository;
    }

    public User findUserById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User", "id", id));
    }

    public User findUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User", "email", email));
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    @Transactional
    public User createFacultyAccount(
            String fullName,
            String email,
            String rawPassword) {
        return createUser(fullName, email, rawPassword, User.Role.FACULTY, true);
    }

    @Transactional
    public User createUser(
            String fullName,
            String email,
            String rawPassword,
            User.Role role,
            Boolean active) {

        String cleanName = requireName(fullName);
        String normalizedEmail = normalizeEmail(email);
        validatePassword(rawPassword);
        if (role == null) {
            throw new IllegalArgumentException("Select a valid user role.");
        }
        if (userRepository.findByEmail(normalizedEmail).isPresent()) {
            throw new ConflictException("An account with this email already exists.");
        }

        User user = new User();
        user.setFullName(cleanName);
        user.setEmail(normalizedEmail);
        user.setPassword(passwordEncoder.encode(rawPassword));
        user.setRole(role);
        user.setActive(active == null || active);
        return userRepository.save(user);
    }

    @Transactional
    public User updateUser(
            Long id,
            String fullName,
            String email,
            User.Role role,
            Boolean active,
            String rawPassword) {

        User user = findUserById(id);
        if (fullName != null && !fullName.isBlank()) {
            user.setFullName(fullName.trim());
        }
        if (email != null && !email.isBlank()) {
            String normalizedEmail = normalizeEmail(email);
            if (!normalizedEmail.equals(user.getEmail())
                    && userRepository.findByEmail(normalizedEmail).isPresent()) {
                throw new ConflictException("An account with this email already exists.");
            }
            user.setEmail(normalizedEmail);
        }
        if (role != null) {
            user.setRole(role);
        }
        if (active != null) {
            user.setActive(active);
        }
        if (rawPassword != null && !rawPassword.isBlank()) {
            validatePassword(rawPassword);
            user.setPassword(passwordEncoder.encode(rawPassword));
        }
        return userRepository.save(user);
    }

    private String requireName(String fullName) {
        if (fullName == null || fullName.isBlank()) {
            throw new IllegalArgumentException("Full name is required.");
        }
        if (fullName.trim().length() > 255) {
            throw new IllegalArgumentException("Full name must be 255 characters or fewer.");
        }
        return fullName.trim();
    }

    private String normalizeEmail(String email) {
        if (email == null || email.isBlank()) {
            throw new IllegalArgumentException("Email is required.");
        }
        String normalized = email.trim().toLowerCase(Locale.ROOT);
        if (normalized.length() > 255) {
            throw new IllegalArgumentException("Email must be 255 characters or fewer.");
        }
        return normalized;
    }

    private void validatePassword(String rawPassword) {
        if (rawPassword == null || rawPassword.length() < 8 || rawPassword.length() > 72) {
            throw new IllegalArgumentException(
                    "Password must be between 8 and 72 characters.");
        }
    }

    @org.springframework.transaction.annotation.Transactional
    public User promoteToAdmin(Long id) {
        User user = findUserById(id);
        user.setRole(User.Role.ADMIN);
        return userRepository.save(user);
    }

    @org.springframework.transaction.annotation.Transactional
    public User setRole(Long id, User.Role role) {
        User user = findUserById(id);
        user.setRole(role);
        return userRepository.save(user);
    }

    @org.springframework.transaction.annotation.Transactional
    public void deleteUser(Long id) {
        User user = findUserById(id);

        // Rows that point at the user must go first, or the database refuses
        // the delete and the user stays in the table.
        reservationRepository.deleteAll(reservationRepository.findByUserId(id));
        notificationRepository.deleteAll(notificationRepository.findByUser(user));
        profilePhotoService.deletePhoto(id);

        // These rows can stay, but without the user link.
        maintenanceRepository.findByAssignedTo(user).forEach(maintenance -> {
            maintenance.setAssignedTo(null);
            maintenanceRepository.save(maintenance);
        });
        auditLogRepository.findByAdmin(user).forEach(log -> {
            log.setAdmin(null);
            auditLogRepository.save(log);
        });

        userRepository.delete(user);
    }

    @org.springframework.transaction.annotation.Transactional
    public User setActive(Long id, boolean active) {
        User user = findUserById(id);
        user.setActive(active);
        return userRepository.save(user);
    }
}
