package com.ecof.os.iam.service;

import com.ecof.os.iam.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Ensures seeded demo passwords prefixed with "{INIT}" are BCrypt-encoded on startup.
 */
@Component
@RequiredArgsConstructor
public class DemoPasswordSeeder implements ApplicationRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        userRepository.findAll().forEach(user -> {
            String raw = user.getPasswordHash();
            if (raw != null && raw.startsWith("{INIT}")) {
                user.setPasswordHash(passwordEncoder.encode(raw.substring(6)));
                userRepository.save(user);
            }
        });
    }
}
