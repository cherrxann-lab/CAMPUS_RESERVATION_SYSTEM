package com.campus.reservation.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.campus.reservation.model.User;
import com.campus.reservation.repository.UserRepository;
import com.campus.reservation.service.AuthService;

/**
 * One-time helper for giving an existing account a real password.
 *
 * <p>Set it in the git-ignored application-local.properties (or the
 * APP_SEED_PASSWORDS environment variable), start the application once, and
 * remove the value again:
 *
 * <pre>
 * app.seed-passwords=admin@campus.edu=one12345,maria.santos@campus.edu=two12345
 * </pre>
 *
 * Passwords are hashed with the application's BCrypt encoder and are never
 * logged or written to disk by this class.
 */
@Component
public class PasswordSeedRunner implements ApplicationRunner {

    private static final Logger log =
            LoggerFactory.getLogger(PasswordSeedRunner.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final String seedPasswords;

    public PasswordSeedRunner(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.seed-passwords:}") String seedPasswords) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.seedPasswords = seedPasswords;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {

        if (seedPasswords == null || seedPasswords.isBlank()) {
            return;
        }

        for (String entry : seedPasswords.split(",")) {
            int separator = entry.indexOf('=');

            if (separator < 0) {
                log.warn("Ignoring malformed app.seed-passwords entry "
                        + "(expected email=password).");
                continue;
            }

            String email = AuthService.normalize(entry.substring(0, separator));
            String password = entry.substring(separator + 1);

            if (password.length() < 8) {
                log.warn("Skipping {}: password is shorter than 8 characters.",
                        email);
                continue;
            }

            User user = userRepository.findByEmail(email).orElse(null);

            if (user == null) {
                log.warn("Skipping {}: no account with that email.", email);
                continue;
            }

            user.setPassword(passwordEncoder.encode(password));
            userRepository.save(user);
            log.info("Stored a new password hash for {}.", email);
        }

        log.info("app.seed-passwords is still set. Remove it from "
                + "application-local.properties now that the hashes are stored.");
    }
}
