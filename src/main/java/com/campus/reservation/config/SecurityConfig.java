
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
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import org.springframework.security.web.csrf.CsrfTokenRequestAttributeHandler;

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

                        // Public pages and static files.
                        .requestMatchers(
                                "/", "/index.html", "/favicon.ico", "/error",
                                "/css/**", "/js/**", "/images/**")
                        .permitAll()

                        // Authentication endpoints.
                        .requestMatchers(
                                "/api/auth/register",
                                "/api/auth/login",
                                "/api/auth/csrf")
                        .permitAll()

                        // All authenticated roles can view available facilities.
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/facilities/available")
                        .hasAnyRole("STUDENT", "FACULTY", "ADMIN")

                        // Only ADMIN can view all facilities and individual facility details.
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/facilities",
                                "/api/facilities/*")
                        .hasRole("ADMIN")

                        // Only ADMIN can modify facilities.
                        .requestMatchers(HttpMethod.POST, "/api/facilities/**")
                        .hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/api/facilities/**")
                        .hasRole("ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/api/facilities/**")
                        .hasRole("ADMIN")

                        // Only ADMIN can manage users.
                        .requestMatchers("/api/users/**")
                        .hasRole("ADMIN")

                        // FACULTY can view their own reservations.
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/reservations/mine")
                        .hasRole("FACULTY")

                        // FACULTY can create reservations.
                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/reservations")
                        .hasRole("FACULTY")

                        // FACULTY can cancel reservations they made.
                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/reservations/*/cancel")
                        .hasRole("FACULTY")

                        // All other reservation endpoints are ADMIN-only.
                        .requestMatchers("/api/reservations/**")
                        .hasRole("ADMIN")

                        // Everything else requires authentication.
                        .anyRequest().authenticated())

                .exceptionHandling(handling -> handling
                        .authenticationEntryPoint(authenticationEntryPoint)
                        .accessDeniedHandler(accessDeniedHandler))

                .formLogin(form -> form.disable())
                .httpBasic(basic -> basic.disable())
                .logout(logout -> logout.disable());

        return http.build();
    }
}
