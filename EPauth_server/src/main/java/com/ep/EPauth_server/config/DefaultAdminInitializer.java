package com.ep.EPauth_server.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.ep.EPauth_server.entity.Role;
import com.ep.EPauth_server.entity.User;
import com.ep.EPauth_server.repo.UserRepo;

@Component
@Order(1)
public class DefaultAdminInitializer implements CommandLineRunner {

    private final UserRepo userRepo;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.default-admin.username}")
    private String username;

    @Value("${app.default-admin.phone}")
    private String phone;

    @Value("${app.default-admin.email}")
    private String email;

    @Value("${app.default-admin.password}")
    private String password;

    public DefaultAdminInitializer(UserRepo userRepo, PasswordEncoder passwordEncoder) {
        this.userRepo = userRepo;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        User existingAdmin = userRepo.findByEmail(email).orElse(null);
        if (existingAdmin != null) {
            if (existingAdmin.getRole() != Role.SUPER_ADMIN) {
                existingAdmin.setRole(Role.SUPER_ADMIN);
                existingAdmin.setActive(true);
                userRepo.save(existingAdmin);
            }
            return;
        }

        User admin = new User();
        admin.setUsername(username);
        admin.setPhone(phone);
        admin.setEmail(email);
        admin.setPassword(passwordEncoder.encode(password));
        admin.setRole(Role.SUPER_ADMIN);
        admin.setActive(true);

        userRepo.save(admin);
    }
}
