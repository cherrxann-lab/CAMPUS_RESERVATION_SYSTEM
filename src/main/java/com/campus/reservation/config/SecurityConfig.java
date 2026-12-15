
package com.campus.reservation.config;

import org.springframework.beans.factory.annotation.Value;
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
import org.springframework.security.web.authentication.RememberMeServices;
import org.springframework.security.web.authentication.rememberme.TokenBasedRememberMeServices;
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
    public TokenBasedRememberMeServices rememberMeServices(
            UserDetailsService userDetailsService,
            @Value("${app.remember-me.key}") String rememberMeKey) {

        TokenBasedRememberMeServices services = new TokenBasedRememberMeServices(
                rememberMeKey,
                userDetailsService,
                TokenBasedRememberMeServices.RememberMeTokenAlgorithm.SHA256);
        services.setParameter("remember-me");
        services.setAlwaysRemember(true);
        services.setTokenValiditySeconds(30 * 24 * 60 * 60);
        services.setCookieName("CAMPUS_REMEMBER_ME");
        services.setUseSecureCookie(false);
        return services;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http,
            SecurityContextRepository securityContextRepository,
            RememberMeServices rememberMeServices,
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

                .rememberMe(remember -> remember
                        .rememberMeServices(rememberMeServices))

                .authorizeHttpRequests(auth -> auth

                        // Public pages and static files.
                        .requestMatchers(
                                "/", "/index.html", "/favicon.ico", "/error",
                                "/css/**", "/js/**", "/images/**")
                        .permitAll()

                        // Public authentication endpoints.
                        .requestMatchers(
                                "/api/auth/register",
                                "/api/auth/login",
                                "/api/auth/csrf")
                        .permitAll()

                        // Visitors can browse facilities on the public landing page.
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/facilities/available")
                        .permitAll()

                        // Facility listings are public read-only data.
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/facilities",
                                "/api/facilities/*")
                        .permitAll()

                        // Only ADMIN can manage facilities.
                        .requestMatchers(HttpMethod.POST, "/api/facilities/**")
                        .hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/api/facilities/**")
                        .hasRole("ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/api/facilities/**")
                        .hasRole("ADMIN")

                        // Only ADMIN can manage users and admin operations.
                        .requestMatchers("/api/users/**")
                        .hasRole("ADMIN")
                        .requestMatchers("/api/admin/**")
                        .hasRole("ADMIN")

                        // Equipment browsing and management.
                        .requestMatchers(HttpMethod.GET, "/api/equipment/**")
                        .hasRole("ADMIN")
                        .requestMatchers(HttpMethod.POST, "/api/equipment/**")
                        .hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/api/equipment/**")
                        .hasRole("ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/api/equipment/**")
                        .hasRole("ADMIN")

                        // ADMIN reservation review.
                        .requestMatchers(
                                "/api/reservations/pending",
                                "/api/reservations/*/approve",
                                "/api/reservations/*/reject")
                        .hasRole("ADMIN")

                        // Signed-in users can view their own reservations.
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/reservations/mine")
                        .hasAnyRole("STUDENT", "FACULTY", "STAFF", "DEPARTMENT_COORDINATOR", "ADMIN")

                        // FACULTY and ADMIN can view reservations by facility.
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/reservations/facility/*")
                        .hasAnyRole("FACULTY", "ADMIN")

                        // Only ADMIN can view all reservations.
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/reservations")
                        .hasRole("ADMIN")

                        // Signed-in users can create reservations.
                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/reservations")
                        .hasAnyRole("STUDENT", "FACULTY", "STAFF", "DEPARTMENT_COORDINATOR", "ADMIN")

                        // Signed-in users can request cancellation of their own reservations.
                        // Ownership and required reason are checked by the service.
                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/reservations/*/cancel")
                        .hasAnyRole("STUDENT", "FACULTY", "STAFF", "DEPARTMENT_COORDINATOR", "ADMIN")

                        // Remaining reservation operations are ADMIN-only.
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
