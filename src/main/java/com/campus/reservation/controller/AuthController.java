package com.campus.reservation.controller;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.logout.SecurityContextLogoutHandler;
import org.springframework.security.web.authentication.rememberme.TokenBasedRememberMeServices;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.campus.reservation.dto.LoginRequest;
import com.campus.reservation.dto.RegisterRequest;
import com.campus.reservation.dto.UserResponseDTO;
import com.campus.reservation.model.User;
import com.campus.reservation.security.UserPrincipal;
import com.campus.reservation.service.AuthService;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final SecurityContextRepository securityContextRepository;
    private final TokenBasedRememberMeServices rememberMeServices;

    public AuthController(
            AuthService authService,
            SecurityContextRepository securityContextRepository,
            TokenBasedRememberMeServices rememberMeServices) {
        this.authService = authService;
        this.securityContextRepository = securityContextRepository;
        this.rememberMeServices = rememberMeServices;
    }

    /**
     * Hands the CSRF token to the JavaScript client. The token is also set as
     * the readable XSRF-TOKEN cookie; this body is easier to consume.
     */
    @GetMapping("/csrf")
    public Map<String, String> csrfToken(CsrfToken csrfToken) {
        return Map.of(
                "token", csrfToken.getToken(),
                "headerName", csrfToken.getHeaderName());
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public UserResponseDTO register(@Valid @RequestBody RegisterRequest request) {
        User user = authService.register(
                request.getFullName(),
                request.getEmail(),
                request.getPassword());

        return UserResponseDTO.fromEntity(user);
    }

    @PostMapping("/login")
    public UserResponseDTO login(
            @Valid @RequestBody LoginRequest request,
            HttpServletRequest httpRequest,
            HttpServletResponse httpResponse) {

        Authentication authentication = authService.authenticate(
                request.getEmail(),
                request.getPassword());

        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(authentication);
        SecurityContextHolder.setContext(context);

        // Rotate the session id on login to prevent session fixation.
        httpRequest.getSession(true);
        httpRequest.changeSessionId();

        securityContextRepository.saveContext(context, httpRequest, httpResponse);

        if (Boolean.TRUE.equals(request.getRememberMe())) {
            rememberMeServices.loginSuccess(httpRequest, httpResponse, authentication);
        } else {
            rememberMeServices.loginFail(httpRequest, httpResponse);
        }

        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        return UserResponseDTO.of(
                principal.getId(),
                principal.getFullName(),
                principal.getUsername(),
                principal.getRole());
    }

    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void logout(
            HttpServletRequest request,
            HttpServletResponse response,
            Authentication authentication) {

        rememberMeServices.logout(request, response, authentication);
        new SecurityContextLogoutHandler().logout(request, response, authentication);
    }

    @GetMapping("/me")
    public UserResponseDTO currentUser(
            @AuthenticationPrincipal UserPrincipal principal) {

        return UserResponseDTO.of(
                principal.getId(),
                principal.getFullName(),
                principal.getUsername(),
                principal.getRole());
    }

    @PutMapping("/profile")
    public UserResponseDTO updateProfile(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody ProfileUpdateRequest request) {

        User user = authService.updateProfile(
                principal.getId(),
                request.getFullName(),
                request.getEmail(),
                request.getCurrentPassword(),
                request.getNewPassword());

        return UserResponseDTO.fromEntity(user);
    }

    public static class ProfileUpdateRequest {

        @jakarta.validation.constraints.NotBlank(message = "Full name is required")
        @jakarta.validation.constraints.Size(max = 255, message = "Full name must be 255 characters or fewer")
        private String fullName;

        @jakarta.validation.constraints.NotBlank(message = "Email is required")
        @jakarta.validation.constraints.Email(message = "Enter a valid email address")
        @jakarta.validation.constraints.Size(max = 255, message = "Email must be 255 characters or fewer")
        private String email;

        @jakarta.validation.constraints.NotBlank(message = "Current password is required")
        private String currentPassword;

        private String newPassword;

        public String getFullName() {
            return fullName;
        }

        public void setFullName(String fullName) {
            this.fullName = fullName;
        }

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public String getCurrentPassword() {
            return currentPassword;
        }

        public void setCurrentPassword(String currentPassword) {
            this.currentPassword = currentPassword;
        }

        public String getNewPassword() {
            return newPassword;
        }

        public void setNewPassword(String newPassword) {
            this.newPassword = newPassword;
        }
    }
}
