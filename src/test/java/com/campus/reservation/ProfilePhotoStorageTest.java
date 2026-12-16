package com.campus.reservation;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Map;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import com.campus.reservation.controller.AuthController;
import com.campus.reservation.model.ProfilePhoto;
import com.campus.reservation.model.User;
import com.campus.reservation.repository.ProfilePhotoRepository;
import com.campus.reservation.security.UserPrincipal;
import com.campus.reservation.service.AuthService;
import com.campus.reservation.service.UserService;

/**
 * Proves that a photo sent by the profile page is written to the
 * profile_photos table, updated there, read back from there and removed
 * with the user.
 */
@SpringBootTest
@ActiveProfiles("test")
class ProfilePhotoStorageTest {

    @Autowired
    private AuthController authController;

    @Autowired
    private AuthService authService;

    @Autowired
    private UserService userService;

    @Autowired
    private ProfilePhotoRepository profilePhotoRepository;

    @Test
    void profilePhotoIsStoredInTheDatabase() {
        User user = authService.register(
                "Photo Tester", "photo.tester@campus.edu", "password123");
        UserPrincipal principal = new UserPrincipal(user);
        String first = "data:image/png;base64,AAAA";

        authController.setProfilePhoto(principal, Map.of("photoData", first));

        ProfilePhoto saved = profilePhotoRepository.findByUserId(user.getId())
                .orElseThrow();
        assertThat(saved.getPhotoData()).isEqualTo(first);
        assertThat(saved.getContentType()).isEqualTo("image/png");
        assertThat(authController.getProfilePhoto(principal).get("photoData"))
                .isEqualTo(first);

        // A second upload replaces the row for the same user.
        String second = "data:image/jpeg;base64,BBBB";
        authController.setProfilePhoto(principal, Map.of("photoData", second));
        assertThat(profilePhotoRepository.findByUserId(user.getId()).get()
                .getPhotoData()).isEqualTo(second);
        assertThat(profilePhotoRepository.count()).isEqualTo(1);

        // Removing the photo clears the row.
        authController.deleteProfilePhoto(principal);
        assertThat(profilePhotoRepository.findByUserId(user.getId())).isEmpty();
    }

    @Test
    void deletingAUserAlsoDeletesTheStoredPhoto() {
        User user = authService.register(
                "Second Tester", "second.tester@campus.edu", "password123");
        authController.setProfilePhoto(
                new UserPrincipal(user), Map.of("photoData", "data:image/png;base64,CCCC"));
        assertThat(profilePhotoRepository.findByUserId(user.getId())).isPresent();

        userService.deleteUser(user.getId());

        assertThat(profilePhotoRepository.findByUserId(user.getId())).isEmpty();
    }
}
