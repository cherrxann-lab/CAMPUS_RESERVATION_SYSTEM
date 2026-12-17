package com.campus.reservation;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Map;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import java.time.LocalDateTime;

import com.campus.reservation.controller.AuthController;
import com.campus.reservation.model.AuditLog;
import com.campus.reservation.model.Facility;
import com.campus.reservation.model.Notification;
import com.campus.reservation.model.ProfilePhoto;
import com.campus.reservation.model.Reservation;
import com.campus.reservation.model.User;
import com.campus.reservation.repository.AuditLogRepository;
import com.campus.reservation.repository.FacilityRepository;
import com.campus.reservation.repository.NotificationRepository;
import com.campus.reservation.repository.ProfilePhotoRepository;
import com.campus.reservation.repository.ReservationRepository;
import com.campus.reservation.repository.UserRepository;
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

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private FacilityRepository facilityRepository;

    @Autowired
    private ReservationRepository reservationRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private AuditLogRepository auditLogRepository;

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
    void anAdminCanDeleteAUserWhoHasReservations() {
        User user = authService.register(
                "Record Holder", "records@campus.edu", "password123");

        Facility facility = new Facility();
        facility.setName("Delete Test Room");
        facility.setDescription("Room for the delete test");
        facility.setType("STUDY_ROOM");
        facility.setLocation("Main Building");
        facility.setCapacity(10);
        facility.setAvailable(true);
        facilityRepository.save(facility);

        Reservation reservation = new Reservation();
        reservation.setUser(user);
        reservation.setFacility(facility);
        reservation.setStartTime(LocalDateTime.now().plusDays(2));
        reservation.setEndTime(LocalDateTime.now().plusDays(2).plusHours(1));
        reservation.setPurpose("Delete test");
        reservation.setStatus(Reservation.Status.PENDING);
        reservation.setAttendees(2);
        reservationRepository.save(reservation);

        Notification notification = new Notification();
        notification.setUser(user);
        notification.setType(Notification.Type.BOOKING_CREATED);
        notification.setMessage("Hello");
        notificationRepository.save(notification);

        AuditLog log = new AuditLog();
        log.setAdmin(user);
        log.setAction("TEST");
        log.setEntityType("User");
        auditLogRepository.save(log);

        UserPrincipal principal = new UserPrincipal(user);
        authController.setProfilePhoto(principal, Map.of("photoData", "data:image/png;base64,DDDD"));

        userService.deleteUser(user.getId());

        assertThat(userRepository.findById(user.getId())).isEmpty();
        assertThat(reservationRepository.findByUserId(user.getId())).isEmpty();
        assertThat(notificationRepository.findByUser(user)).isEmpty();
        assertThat(profilePhotoRepository.findByUserId(user.getId())).isEmpty();
        assertThat(auditLogRepository.findByAdmin(user)).isEmpty();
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
