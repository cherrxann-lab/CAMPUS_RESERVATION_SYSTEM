package com.campus.reservation.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.campus.reservation.exception.ResourceNotFoundException;
import com.campus.reservation.model.User;
import com.campus.reservation.repository.UserRepository;

@Service
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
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
}