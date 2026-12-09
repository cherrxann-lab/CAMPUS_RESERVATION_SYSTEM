package com.campus.reservation.repository;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDateTime;
import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.boot.jpa.test.autoconfigure.TestEntityManager;
import org.springframework.test.context.ActiveProfiles;

import com.campus.reservation.model.Facility;
import com.campus.reservation.model.Reservation;
import com.campus.reservation.model.User;

/**
 * Proves the half-open overlap query (existing.end > new.start AND
 * existing.start < new.end) against a real database. H2 in MySQL mode, never
 * MySQL itself.
 */
@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@ActiveProfiles("test")
class ReservationRepositoryTest {

    @Autowired
    private ReservationRepository reservationRepository;

    @Autowired
    private TestEntityManager entityManager;

    private User student;
    private Facility facility;

    private static final LocalDateTime BASE =
            LocalDateTime.of(2030, 5, 1, 10, 0);

    @BeforeEach
    void setUp() {
        student = new User();
        student.setFullName("Ana Cruz");
        student.setEmail("ana." + System.nanoTime() + "@campus.edu");
        student.setPassword("$2a$10$not-a-real-hash");
        student.setRole(User.Role.STUDENT);
        student = entityManager.persistAndFlush(student);

        facility = new Facility();
        facility.setName("Lab 1");
        facility.setDescription("Computer lab");
        facility.setType("LAB");
        facility.setLocation("Building A");
        facility.setCapacity(30);
        facility.setAvailable(true);
        facility = entityManager.persistAndFlush(facility);
    }

    private Reservation persist(
            LocalDateTime start,
            LocalDateTime end,
            Reservation.Status status) {

        Reservation reservation = new Reservation();
        reservation.setUser(student);
        reservation.setFacility(facility);
        reservation.setStartTime(start);
        reservation.setEndTime(end);
        reservation.setPurpose("Test booking");
        reservation.setStatus(status);

        Reservation saved = entityManager.persistAndFlush(reservation);
        entityManager.clear();
        return saved;
    }

    @Test
    void findsOverlappingReservation() {
        persist(BASE, BASE.plusHours(2), Reservation.Status.PENDING);

        List<Reservation> conflicts = reservationRepository.findConflicts(
                facility.getId(), BASE.plusMinutes(30), BASE.plusHours(3));

        assertThat(conflicts).hasSize(1);
    }

    @Test
    void findsReservationThatFullyContainsTheRequestedSlot() {
        persist(BASE, BASE.plusHours(4), Reservation.Status.APPROVED);

        assertThat(reservationRepository.findConflicts(
                facility.getId(), BASE.plusHours(1), BASE.plusHours(2)))
                .hasSize(1);
    }

    @Test
    void backToBackSlotsDoNotConflict() {
        persist(BASE, BASE.plusHours(1), Reservation.Status.APPROVED);

        // Starts exactly when the existing booking ends.
        assertThat(reservationRepository.findConflicts(
                facility.getId(), BASE.plusHours(1), BASE.plusHours(2)))
                .isEmpty();

        // Ends exactly when the existing booking starts.
        assertThat(reservationRepository.findConflicts(
                facility.getId(), BASE.minusHours(1), BASE))
                .isEmpty();
    }

    @Test
    void cancelledAndRejectedReservationsAreIgnored() {
        persist(BASE, BASE.plusHours(2), Reservation.Status.CANCELLED);
        persist(BASE.plusHours(3), BASE.plusHours(5), Reservation.Status.REJECTED);

        assertThat(reservationRepository.findConflicts(
                facility.getId(), BASE, BASE.plusHours(5)))
                .isEmpty();
    }

    @Test
    void otherFacilityReservationsAreIgnored() {
        Facility other = new Facility();
        other.setName("Gym");
        other.setDescription("Sports hall");
        other.setType("SPORTS");
        other.setLocation("Building B");
        other.setCapacity(100);
        other.setAvailable(true);
        other = entityManager.persistAndFlush(other);

        Reservation reservation = new Reservation();
        reservation.setUser(student);
        reservation.setFacility(other);
        reservation.setStartTime(BASE);
        reservation.setEndTime(BASE.plusHours(2));
        reservation.setPurpose("Practice");
        reservation.setStatus(Reservation.Status.PENDING);
        entityManager.persistAndFlush(reservation);

        assertThat(reservationRepository.findConflicts(
                facility.getId(), BASE, BASE.plusHours(2)))
                .isEmpty();
    }
}
