package com.campus.reservation.security;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.web.authentication.rememberme.TokenBasedRememberMeServices;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

/**
 * Remember-me services for the JSON login endpoint.
 *
 * The stock class writes the cookie only when the request has a
 * "remember-me" parameter. A JSON login body has no such parameter, so the
 * cookie was never created. This subclass lets the controller pass the JSON
 * "rememberMe" flag directly.
 */
public class JsonRememberMeServices extends TokenBasedRememberMeServices {

    public JsonRememberMeServices(String key, UserDetailsService userDetailsService) {
        super(key, userDetailsService, RememberMeTokenAlgorithm.SHA256);
    }

    /** Writes the remember-me cookie for a successful JSON login. */
    public void remember(
            HttpServletRequest request,
            HttpServletResponse response,
            Authentication authentication) {

        onLoginSuccess(request, response, authentication);
    }
}
