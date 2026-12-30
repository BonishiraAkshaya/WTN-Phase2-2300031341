package com.agriconnect.auth.config;

import com.agriconnect.auth.entity.Role;
import com.agriconnect.auth.entity.User;
import com.agriconnect.auth.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Seeds the initial ADMIN account from environment variables only if absent.
 * Never logs password values.
 */
@Component
public class AdminBootstrapRunner implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminBootstrapRunner.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final String seedAdminEmail;
    private final String seedAdminPassword;

    public AdminBootstrapRunner(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            @Value("${security.admin.seed-email:}") String seedAdminEmail,
            @Value("${security.admin.seed-password:}") String seedAdminPassword
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.seedAdminEmail = seedAdminEmail == null ? "" : seedAdminEmail.trim().toLowerCase();
        this.seedAdminPassword = seedAdminPassword == null ? "" : seedAdminPassword;
    }

    @Override
    public void run(String... args) {
        if (seedAdminEmail.isBlank() || seedAdminPassword.isBlank()) {
            log.warn("SEED_ADMIN_EMAIL or SEED_ADMIN_PASSWORD not set; skipping admin bootstrap.");
            return;
        }
        if (userRepository.existsByEmailIgnoreCase(seedAdminEmail)) {
            log.info("Admin bootstrap account already exists; skipping.");
            return;
        }
        User admin = new User();
        admin.setEmail(seedAdminEmail);
        admin.setFullName("Platform Administrator");
        admin.setPasswordHash(passwordEncoder.encode(seedAdminPassword));
        admin.setRole(Role.ADMIN);
        admin.setEnabled(true);
        userRepository.save(admin);
        log.info("Initialized default ADMIN account from environment configuration.");
    }
}
