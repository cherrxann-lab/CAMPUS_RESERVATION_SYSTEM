package com.campus.reservation.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.ProviderManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import org.springframework.security.web.csrf.CsrfTokenRequestAttributeHandler;

/**
 * Session-based security for a same-origin fetch() frontend.
 *
 * <p>CSRF is enabled and the token is mirrored into a readable XSRF-TOKEN
 * cookie. script.js echoes it back in the X-XSRF-TOKEN header on every
 * mutating request, which is the pattern Spring Security documents for
 * JavaScript clients. Enabling it costs one extra request (GET /api/auth/csrf)
 * and keeps cookie-authenticated writes safe from cross-site forgery.
 */
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationManager authenticationManager(
            UserDetailsService userDetailsService,
            PasswordEncoder passwordEncoder) {

        DaoAuthenticationProvider provider =
                new DaoAuthenticationProvider(userDetailsService);
        provider.setPasswordEncoder(passwordEncoder);
        return new ProviderManager(provider);
    }

    @Bean
    public SecurityContextRepository securityContextRepository() {
        return new HttpSessionSecurityContextRepository();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http,
            SecurityContextRepository securityContextRepository,
            AuthenticationEntryPoint authenticationEntryPoint,
            AccessDeniedHandler accessDeniedHandler) throws Exception {

        CookieCsrfTokenRepository csrfRepository =
                CookieCsrfTokenRepository.withHttpOnlyFalse();

        // Keep the raw token in the cookie so JavaScript can send it back
        // verbatim; the default XOR handler only applies to HTML forms.
        CsrfTokenRequestAttributeHandler csrfHandler =
                new CsrfTokenRequestAttributeHandler();
        csrfHandler.setCsrfRequestAttributeName(null);

        http
                .csrf(csrf -> csrf
                        .csrfTokenRepository(csrfRepository)
                        .csrfTokenRequestHandler(csrfHandler))
                .securityContext(context -> context
                        .securityContextRepository(securityContextRepository))
                .sessionManagement(session -> session
                        .sessionCreationPolicy(SessionCreationPolicy.IF_REQUIRED))
                .authorizeHttpRequests(auth -> auth
                        // Static assets and the login screen.
                        .requestMatchers(
                                "/", "/index.html", "/favicon.ico", "/error",
                                "/css/**", "/js/**", "/images/**")
                        .permitAll()
                        // Account and session endpoints.
                        .requestMatchers(
                                "/api/auth/register",
                                "/api/auth/login",
                                "/api/auth/csrf")
                        .permitAll()
                        // Anyone may browse facilities.
                        .requestMatchers(HttpMethod.GET, "/api/facilities/**")
                        .permitAll()
                        // Facility writes and user administration.
                        .requestMatchers("/api/users/**").hasRole("ADMIN")
                        .requestMatchers("/api/admin/**").hasRole("ADMIN")
                        // Equipment writes are admin-only; browsing is public.
                        .requestMatchers(HttpMethod.GET, "/api/equipment/**")
                        .permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/equipment/**")
                        .hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/api/equipment/**")
                        .hasRole("ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/api/equipment/**")
                        .hasRole("ADMIN")
                        .requestMatchers(HttpMethod.POST, "/api/facilities/**")
                        .hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/api/facilities/**")
                        .hasRole("ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/api/facilities/**")
                        .hasRole("ADMIN")
                        // Reservation review is admin-only.
                        .requestMatchers(
                                "/api/reservations/pending",
                                "/api/reservations/*/approve",
                                "/api/reservations/*/reject")
                        .hasRole("ADMIN")
                        .requestMatchers(HttpMethod.GET, "/api/reservations")
                        .hasRole("ADMIN")
                        .requestMatchers(HttpMethod.GET, "/api/reservations/facility/**")
                        .hasRole("ADMIN")
                        .anyRequest().authenticated())
                .exceptionHandling(handling -> handling
                        .authenticationEntryPoint(authenticationEntryPoint)
                        .accessDeniedHandler(accessDeniedHandler))
                // No HTML login page and no browser popup: /api/auth/login is
                // the only entry point, and /api/auth/logout the only exit.
                .formLogin(form -> form.disable())
                .httpBasic(basic -> basic.disable())
                .logout(logout -> logout.disable());

        return http.build();
    }
}
