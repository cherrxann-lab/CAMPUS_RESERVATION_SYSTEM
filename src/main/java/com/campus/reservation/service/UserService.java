package com.campus.reservation.service;

import java.util.List;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.campus.reservation.exception.ResourceNotFoundException;
import com.campus.reservation.model.User;
import com.campus.reservation.repository.UserRepository;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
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

        if (userRepository.findByEmail(email).isPresent()) {
            throw new IllegalArgumentException(
                    "An account with this email already exists.");
        }

        User faculty = new User();
        faculty.setFullName(fullName.trim());
        faculty.setEmail(email.trim().toLowerCase());
        faculty.setPassword(passwordEncoder.encode(rawPassword));
        faculty.setRole(User.Role.FACULTY);

        return userRepository.save(faculty);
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
        userRepository.delete(user);
    }

    @org.springframework.transaction.annotation.Transactional
    public User setActive(Long id, boolean active) {
        User user = findUserById(id);
        user.setActive(active);
        return userRepository.save(user);
    }
}