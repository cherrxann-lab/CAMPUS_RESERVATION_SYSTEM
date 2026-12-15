
package com.campus.reservation.security;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.LocalDateTime;
import java.util.Map;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import com.campus.reservation.model.Facility;
import com.campus.reservation.model.Reservation;
import com.campus.reservation.model.User;
import com.campus.reservation.repository.FacilityRepository;
import com.campus.reservation.repository.ReservationRepository;
import com.campus.reservation.repository.UserRepository;
import tools.jackson.databind.ObjectMapper;

import jakarta.servlet.http.Cookie;

/**
 * Exercises the real filter chain: session login, role rules, CSRF and the
 * actor identity that comes from the principal rather than the request.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class SecurityRulesTest {

    private static final String PASSWORD = "StudentPass1";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private FacilityRepository facilityRepository;

    @Autowired
    private ReservationRepository reservationRepository;

    private User student;
    private User otherStudent;
    private User faculty;
    private User admin;
    private Facility facility;

    @BeforeEach
    void setUp() {
        student = createUser("Ana Cruz", "ana@campus.test", User.Role.STUDENT);
        otherStudent = createUser("Ben Reyes", "ben@campus.test", User.Role.STUDENT);
        faculty = createUser("Faculty User", "faculty@campus.test", User.Role.FACULTY);
        admin = createUser("Admin User", "admin@campus.test", User.Role.ADMIN);

        facility = new Facility();
        facility.setName("Study Room A");
        facility.setDescription("Quiet room");
        facility.setType("STUDY_ROOM");
        facility.setLocation("Library");
        facility.setCapacity(6);
        facility.setAvailable(true);
        facility = facilityRepository.save(facility);
    }

    private User createUser(String name, String email, User.Role role) {
        User user = new User();
        user.setFullName(name);
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(PASSWORD));
        user.setRole(role);
        return userRepository.save(user);
    }

    /** Fetches a real CSRF token the way the browser client does. */
    private Cookie csrfCookie() throws Exception {
        MvcResult result = mockMvc.perform(get("/api/auth/csrf"))
                .andExpect(status().isOk())
                .andReturn();

        Cookie cookie = result.getResponse().getCookie("XSRF-TOKEN");
        assertThat(cookie).as("XSRF-TOKEN cookie").isNotNull();
        return cookie;
    }

    private MockHttpSession login(String email) throws Exception {
        Cookie csrf = csrfCookie();

        MvcResult result = mockMvc.perform(post("/api/auth/login")
                .cookie(csrf)
                .header("X-XSRF-TOKEN", csrf.getValue())
                .contentType("application/json")
                .content(objectMapper.writeValueAsString(
                        Map.of("email", email, "password", PASSWORD))))
                .andExpect(status().isOk())
                .andReturn();

        MockHttpSession session = (MockHttpSession) result.getRequest().getSession(false);
        assertThat(session).as("authenticated session").isNotNull();
        return session;
    }

    private Reservation reservationFor(User owner, LocalDateTime start) {
        Reservation reservation = new Reservation();
        reservation.setUser(owner);
        reservation.setFacility(facility);
        reservation.setStartTime(start);
        reservation.setEndTime(start.plusHours(1));
        reservation.setPurpose("Owner's booking");
        reservation.setStatus(Reservation.Status.PENDING);
        return reservationRepository.save(reservation);
    }

    // --- unauthenticated -----------------------------------------------------

    @Test
    void unauthenticatedRequestGets401Json() throws Exception {
        mockMvc.perform(get("/api/reservations"))
                .andExpect(status().isUnauthorized())
                .andExpect(content().contentTypeCompatibleWith("application/json"))
                .andExpect(jsonPath("$.error").isNotEmpty());
    }

    @Test
    void wrongPasswordGets401WithoutLeakingCredentials() throws Exception {
        Cookie csrf = csrfCookie();

        String body = objectMapper.writeValueAsString(
                Map.of("email", student.getEmail(), "password", "not-the-password"));

        mockMvc.perform(post("/api/auth/login")
                .cookie(csrf)
                .header("X-XSRF-TOKEN", csrf.getValue())
                .contentType("application/json")
                .content(body))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.error").value("Invalid email or password."))
                .andExpect(content().string(
                        org.hamcrest.Matchers.not(containsString(PASSWORD))));
    }

    // --- CSRF ----------------------------------------------------------------

    @Test
    void mutatingRequestWithoutCsrfTokenIsRejected() throws Exception {
        MockHttpSession session = login(student.getEmail());

        mockMvc.perform(post("/api/reservations")
                .session(session)
                .contentType("application/json")
                .content(bookingBody()))
                .andExpect(status().isForbidden());
    }

    // --- student rules -------------------------------------------------------

    @Test
    void studentCannotListAllUsers() throws Exception {
        MockHttpSession session = login(student.getEmail());

        mockMvc.perform(get("/api/users").session(session))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.error").isNotEmpty());
    }

    @Test
    void studentCannotSeeReviewQueue() throws Exception {
        MockHttpSession session = login(student.getEmail());

        mockMvc.perform(get("/api/reservations/pending").session(session))
                .andExpect(status().isForbidden());
    }

    @Test
    void studentCannotCancelAnotherUsersReservation() throws Exception {
        MockHttpSession session = login(student.getEmail());
        Reservation others = reservationFor(otherStudent, futureStart());

        Cookie csrf = csrfCookie();

        mockMvc.perform(post("/api/reservations/" + others.getId() + "/cancel")
                .session(session)
                .cookie(csrf)
                .header("X-XSRF-TOKEN", csrf.getValue()))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.error")
                        .value("You do not have permission to perform this action."));
    }

    @Test
    void studentCannotReadAnotherUsersReservations() throws Exception {
        MockHttpSession session = login(student.getEmail());

        mockMvc.perform(get("/api/reservations/user/" + otherStudent.getId())
                .session(session))
                .andExpect(status().isForbidden());
    }

    // --- faculty rules -------------------------------------------------------

    @Test
    void bookingIsAttributedToTheSignedInFaculty() throws Exception {
        MockHttpSession session = login(faculty.getEmail());
        Cookie csrf = csrfCookie();

        mockMvc.perform(post("/api/reservations")
                .session(session)
                .cookie(csrf)
                .header("X-XSRF-TOKEN", csrf.getValue())
                .contentType("application/json")
                .content(bookingBody()))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.userId").value(faculty.getId()))
                .andExpect(jsonPath("$.status").value("PENDING"));
    }

    @Test
    void overlappingBookingGets409() throws Exception {
        MockHttpSession session = login(faculty.getEmail());
        Cookie csrf = csrfCookie();

        mockMvc.perform(post("/api/reservations")
                .session(session)
                .cookie(csrf)
                .header("X-XSRF-TOKEN", csrf.getValue())
                .contentType("application/json")
                .content(bookingBody()))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/reservations")
                .session(session)
                .cookie(csrf)
                .header("X-XSRF-TOKEN", csrf.getValue())
                .contentType("application/json")
                .content(bookingBody()))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.error").isNotEmpty());
    }

    // --- admin rules ---------------------------------------------------------

    @Test
    void adminCanListUsersAndReservations() throws Exception {
        MockHttpSession session = login(admin.getEmail());

        mockMvc.perform(get("/api/users").session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(4))
                .andExpect(jsonPath("$[0].email").isNotEmpty())
                .andExpect(jsonPath("$[0].password").doesNotExist());

        mockMvc.perform(get("/api/reservations").session(session))
                .andExpect(status().isOk());
    }

    @Test
    void adminCanApproveAPendingReservation() throws Exception {
        MockHttpSession session = login(admin.getEmail());
        Reservation pending = reservationFor(student, futureStart());

        Cookie csrf = csrfCookie();

        mockMvc.perform(post("/api/reservations/" + pending.getId() + "/approve")
                .session(session)
                .cookie(csrf)
                .header("X-XSRF-TOKEN", csrf.getValue()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("APPROVED"));
    }

    // --- session shape -------------------------------------------------------

    @Test
    void meReturnsProfileWithoutPassword() throws Exception {
        MockHttpSession session = login(student.getEmail());

        mockMvc.perform(get("/api/auth/me").session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(student.getId()))
                .andExpect(jsonPath("$.fullName").value("Ana Cruz"))
                .andExpect(jsonPath("$.email").value(student.getEmail()))
                .andExpect(jsonPath("$.role").value("STUDENT"))
                .andExpect(jsonPath("$.password").doesNotExist());
    }

    @Test
    void logoutEndsTheSession() throws Exception {
        MockHttpSession session = login(student.getEmail());
        Cookie csrf = csrfCookie();

        mockMvc.perform(post("/api/auth/logout")
                .session(session)
                .cookie(csrf)
                .header("X-XSRF-TOKEN", csrf.getValue()))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/auth/me").session(session))
                .andExpect(status().isUnauthorized());
    }

    // --- registration hardening ---------------------------------------------

    @Test
    void registrationAlwaysCreatesAStudent() throws Exception {
        Cookie csrf = csrfCookie();

        mockMvc.perform(post("/api/auth/register")
                .cookie(csrf)
                .header("X-XSRF-TOKEN", csrf.getValue())
                .contentType("application/json")
                .content(objectMapper.writeValueAsString(Map.of(
                        "fullName", "Escalation Attempt",
                        "email", "escalation@campus.test",
                        "password", PASSWORD,
                        "role", "ADMIN",
                        "roles", java.util.List.of("ADMIN", "ROLE_ADMIN")))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.role").value("STUDENT"));
    }

    @Test
    void overLongFullNameIsRejectedWithAFieldError() throws Exception {
        Cookie csrf = csrfCookie();

        mockMvc.perform(post("/api/auth/register")
                .cookie(csrf)
                .header("X-XSRF-TOKEN", csrf.getValue())
                .contentType("application/json")
                .content(objectMapper.writeValueAsString(Map.of(
                        "fullName", "A".repeat(300),
                        "email", "long.name@campus.test",
                        "password", PASSWORD))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fullName").isNotEmpty());
    }

    @Test
    void unknownPublicPathReturns404JsonInsteadOf500() throws Exception {
        MockHttpSession session = login(admin.getEmail());

        mockMvc.perform(get("/api/facilities/9999/availability")
                .session(session))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.error").isNotEmpty());
    }

    private LocalDateTime futureStart() {
        return LocalDateTime.now().plusDays(2)
                .withHour(9).withMinute(0).withSecond(0).withNano(0);
    }

    private String bookingBody() throws Exception {
        LocalDateTime start = futureStart();
        return objectMapper.writeValueAsString(Map.of(
                "facilityId", facility.getId(),
                "startTime", start.toString(),
                "endTime", start.plusHours(1).toString(),
                "purpose", "Study group"));
    }
}
