package com.campus.reservation.service;

import java.util.Locale;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.campus.reservation.exception.ConflictException;
import com.campus.reservation.exception.UnauthorizedException;
import com.campus.reservation.model.User;
import com.campus.reservation.repository.UserRepository;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
    }

    /** Creates a STUDENT account. Passwords are stored as BCrypt hashes only. */
    @Transactional
    public User register(String fullName, String email, String password) {

        String normalizedEmail = normalize(email);

        if (userRepository.findByEmail(normalizedEmail).isPresent()) {
            throw new ConflictException(
                    "An account with this email already exists.");
        }

        User user = new User();
        user.setFullName(fullName.trim());
        user.setEmail(normalizedEmail);
        user.setPassword(passwordEncoder.encode(password));
        user.setRole(User.Role.STUDENT);

        try {
            return userRepository.save(user);
        } catch (DataIntegrityViolationException ex) {
            // A concurrent registration won the unique email constraint.
            throw new ConflictException(
                    "An account with this email already exists.");
        }
    }

    /** Updates the signed-in user's profile. */
    @Transactional
    public User updateProfile(
            Long userId,
            String fullName,
            String email,
            String currentPassword,
            String newPassword) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new com.campus.reservation.exception.ResourceNotFoundException(
                        "User", "id", userId));

        if (!passwordEncoder.matches(currentPassword, user.getPassword())) {
            throw new UnauthorizedException("Current password is incorrect.");
        }

        if (fullName != null && !fullName.isBlank()) {
            user.setFullName(fullName.trim());
        }

        if (email != null && !email.isBlank()) {
            String normalized = normalize(email);
            if (!normalized.equals(user.getEmail())
                    && userRepository.findByEmail(normalized).isPresent()) {
                throw new ConflictException(
                        "An account with this email already exists.");
            }
            user.setEmail(normalized);
        }

        if (newPassword != null && !newPassword.isBlank()) {
            if (newPassword.length() < 8 || newPassword.length() > 72) {
                throw new IllegalArgumentException(
                        "New password must be between 8 and 72 characters.");
            }
            user.setPassword(passwordEncoder.encode(newPassword));
        }

        return userRepository.save(user);
    }

    /** Verifies credentials; the caller stores the result in the session. */
    public Authentication authenticate(String email, String password) {
        try {
            return authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            normalize(email), password));
        } catch (AuthenticationException ex) {
            // Same message for unknown email and wrong password: do not reveal
            // which accounts exist.
            throw new UnauthorizedException("Invalid email or password.");
        }
    }

    public static String normalize(String email) {
        return email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
    }
}
