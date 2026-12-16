package com.campus.reservation.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.campus.reservation.model.ProfilePhoto;
import com.campus.reservation.repository.ProfilePhotoRepository;

@Service
public class ProfilePhotoService {

    private final ProfilePhotoRepository repository;

    public ProfilePhotoService(ProfilePhotoRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public String getPhotoData(Long userId) {
        return repository.findByUserId(userId)
                .map(ProfilePhoto::getPhotoData)
                .orElse(null);
    }

    @Transactional
    public void savePhoto(Long userId, String photoData, String contentType) {
        ProfilePhoto existing = repository.findByUserId(userId).orElse(null);
        if (existing == null) {
            repository.save(new ProfilePhoto(userId, photoData, contentType));
        } else {
            existing.setPhotoData(photoData);
            existing.setContentType(contentType);
            repository.save(existing);
        }
    }

    @Transactional
    public void deletePhoto(Long userId) {
        repository.deleteByUserId(userId);
    }
}