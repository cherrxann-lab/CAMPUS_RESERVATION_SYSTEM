
package com.campus.reservation.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import com.campus.reservation.exception.ForbiddenException;
import com.campus.reservation.exception.ReservationConflictException;
import com.campus.reservation.model.Facility;
import com.campus.reservation.model.Reservation;
import com.campus.reservation.model.User;
import com.campus.reservation.repository.FacilityRepository;
import com.campus.reservation.repository.ReservationRepository;
import com.campus.reservation.repository.UserRepository;
import com.campus.reservation.service.NotificationService;

@ExtendWith(MockitoExtension.class)
class ReservationServiceTest {

    @Mock
    private ReservationRepository reservationRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private FacilityRepository facilityRepository;

    @Mock
    private NotificationService notificationService;

    @InjectMocks
    private ReservationService reservationService;

    private User student;
    private Facility facility;

    private static final Long STUDENT_ID = 7L;
    private static final Long FACILITY_ID = 3L;

    @BeforeEach
    void setUp() {
        student = new User();
        ReflectionTestUtils.setField(student, "id", STUDENT_ID);
        student.setFullName("Ana Cruz");
        student.setEmail("ana@campus.edu");
        student.setPassword("$2a$10$not-a-real-hash");
        student.setRole(User.Role.FACULTY);

        facility = new Facility();
        ReflectionTestUtils.setField(facility, "id", FACILITY_ID);
        facility.setName("Study Room A");
        facility.setAvailable(true);
    }

    private LocalDateTime futureStart() {
        return LocalDateTime.now().plusDays(1).withMinute(0).withSecond(0).withNano(0);
    }

    private void givenUserAndFacility() {
        when(userRepository.findById(STUDENT_ID)).thenReturn(Optional.of(student));
        when(facilityRepository.findByIdForUpdate(FACILITY_ID))
                .thenReturn(Optional.of(facility));
    }

    private void givenSaveReturnsArgument() {
        when(reservationRepository.save(any(Reservation.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));
    }

    private Reservation existingReservation(LocalDateTime start, LocalDateTime end) {
        Reservation reservation = new Reservation();
        reservation.setUser(student);
        reservation.setFacility(facility);
        reservation.setStartTime(start);
        reservation.setEndTime(end);
        reservation.setPurpose("Existing booking");
        reservation.setStatus(Reservation.Status.PENDING);
        return reservation;
    }

    @Test
    void createsPendingReservationWhenSlotIsFree() {
        LocalDateTime start = futureStart();
        LocalDateTime end = start.plusHours(2);

        givenUserAndFacility();
        when(reservationRepository.countActiveReservationsByUserId(STUDENT_ID))
                .thenReturn(0L);
        when(reservationRepository.findConflicts(FACILITY_ID, start, end))
                .thenReturn(List.of());
        givenSaveReturnsArgument();

        Reservation created = reservationService.createReservation(
                STUDENT_ID, FACILITY_ID, start, end, "Group study");

        assertThat(created.getStatus()).isEqualTo(Reservation.Status.PENDING);
        assertThat(created.getUser()).isSameAs(student);
        assertThat(created.getFacility()).isSameAs(facility);
        assertThat(created.getStartTime()).isEqualTo(start);
        assertThat(created.getEndTime()).isEqualTo(end);
        assertThat(created.getPurpose()).isEqualTo("Group study");
        verify(reservationRepository).save(any(Reservation.class));
    }

    @Test
    void rejectsOverlappingSlot() {
        LocalDateTime start = futureStart();
        LocalDateTime end = start.plusHours(2);

        givenUserAndFacility();
        when(reservationRepository.countActiveReservationsByUserId(STUDENT_ID))
                .thenReturn(0L);
        when(reservationRepository.findConflicts(FACILITY_ID, start, end))
                .thenReturn(List.of(
                        existingReservation(start.plusMinutes(30), end.plusHours(1))));

        assertThatThrownBy(() -> reservationService.createReservation(
                STUDENT_ID, FACILITY_ID, start, end, "Group study"))
                .isInstanceOf(ReservationConflictException.class)
                .hasMessageContaining("already has a pending or approved reservation");

        verify(reservationRepository, never()).save(any(Reservation.class));
    }

    @Test
    void rejectsEndTimeBeforeStartTime() {
        LocalDateTime start = futureStart();

        assertThatThrownBy(() -> reservationService.createReservation(
                STUDENT_ID, FACILITY_ID, start, start.minusHours(1), "Group study"))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("End time must be after start time");

        verifyNoInteractions(reservationRepository, facilityRepository);
    }

    @Test
    void rejectsStartTimeInThePast() {
        LocalDateTime start = LocalDateTime.now().minusHours(1);

        assertThatThrownBy(() -> reservationService.createReservation(
                STUDENT_ID, FACILITY_ID, start, start.plusHours(2), "Group study"))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("must be in the future");

        verifyNoInteractions(reservationRepository, facilityRepository);
    }

    @Test
    void allowsBackToBackSlotWhenNoConflictIsReported() {
        LocalDateTime start = futureStart();
        LocalDateTime end = start.plusHours(1);

        givenUserAndFacility();
        when(reservationRepository.countActiveReservationsByUserId(STUDENT_ID))
                .thenReturn(0L);
        when(reservationRepository.findConflicts(FACILITY_ID, start, end))
                .thenReturn(List.of());
        givenSaveReturnsArgument();

        Reservation created = reservationService.createReservation(
                STUDENT_ID, FACILITY_ID, start, end, "Right after the previous booking");

        assertThat(created.getStatus()).isEqualTo(Reservation.Status.PENDING);
        verify(reservationRepository).findConflicts(
                eq(FACILITY_ID), eq(start), eq(end));
    }

    @Test
    void rejectsBookingForUnavailableFacility() {
        facility.setAvailable(false);
        LocalDateTime start = futureStart();

        givenUserAndFacility();
        when(reservationRepository.countActiveReservationsByUserId(STUDENT_ID))
                .thenReturn(0L);

        assertThatThrownBy(() -> reservationService.createReservation(
                STUDENT_ID, FACILITY_ID, start, start.plusHours(1), "Group study"))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("not currently available");

        verify(reservationRepository, never()).save(any(Reservation.class));
    }

    @Test
    void ownerCanCancelPendingReservation() {
        LocalDateTime start = futureStart();
        Reservation reservation = existingReservation(start, start.plusHours(1));
        ReflectionTestUtils.setField(reservation, "id", 42L);

        when(userRepository.findById(STUDENT_ID)).thenReturn(Optional.of(student));
        when(reservationRepository.findById(42L)).thenReturn(Optional.of(reservation));
        givenSaveReturnsArgument();

        Reservation cancelled = reservationService.cancel(
                42L, STUDENT_ID, "Schedule changed");

        assertThat(cancelled.getStatus()).isEqualTo(Reservation.Status.CANCELLED);
        assertThat(cancelled.getCancellationReason()).isEqualTo("Schedule changed");
        verify(reservationRepository).save(reservation);
    }

    @Test
    void ownerCanCancelApprovedReservation() {
        LocalDateTime start = futureStart();
        Reservation reservation = existingReservation(start, start.plusHours(1));
        reservation.setStatus(Reservation.Status.APPROVED);
        ReflectionTestUtils.setField(reservation, "id", 43L);

        when(userRepository.findById(STUDENT_ID)).thenReturn(Optional.of(student));
        when(reservationRepository.findById(43L)).thenReturn(Optional.of(reservation));
        givenSaveReturnsArgument();

        Reservation cancelled = reservationService.cancel(
                43L, STUDENT_ID, "Schedule changed");

        assertThat(cancelled.getStatus()).isEqualTo(Reservation.Status.CANCELLED);
        assertThat(cancelled.getCancellationReason()).isEqualTo("Schedule changed");
    }

    @Test
    void nonOwnerCannotCancelReservation() {
        LocalDateTime start = futureStart();
        Reservation reservation = existingReservation(start, start.plusHours(1));
        ReflectionTestUtils.setField(reservation, "id", 44L);

        User otherFaculty = new User();
        otherFaculty.setRole(User.Role.FACULTY);

        when(userRepository.findById(99L)).thenReturn(Optional.of(otherFaculty));
        when(reservationRepository.findById(44L)).thenReturn(Optional.of(reservation));

        assertThatThrownBy(() -> reservationService.cancel(
                44L, 99L, "Schedule changed"))
                .isInstanceOf(ForbiddenException.class)
                .hasMessageContaining("only cancel your own");

        verify(reservationRepository, never()).save(any(Reservation.class));
    }

    @Test
    void rejectsRejectionWithoutReason() {
        Reservation reservation = existingReservation(futureStart(), futureStart().plusHours(1));
        ReflectionTestUtils.setField(reservation, "id", 45L);

        when(reservationRepository.findById(45L)).thenReturn(Optional.of(reservation));

        assertThatThrownBy(() -> reservationService.rejectReservation(45L, "  "))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("reason for rejection");

        verify(reservationRepository, never()).save(any(Reservation.class));
    }

    @Test
    void adminCanRejectPendingReservationWithReason() {
        Reservation reservation = existingReservation(futureStart(), futureStart().plusHours(1));
        ReflectionTestUtils.setField(reservation, "id", 46L);

        when(reservationRepository.findById(46L)).thenReturn(Optional.of(reservation));
        givenSaveReturnsArgument();

        Reservation rejected = reservationService.rejectReservation(46L, " Room needed ");

        assertThat(rejected.getStatus()).isEqualTo(Reservation.Status.REJECTED);
        assertThat(rejected.getDecisionReason()).isEqualTo("Room needed");
    }
}
