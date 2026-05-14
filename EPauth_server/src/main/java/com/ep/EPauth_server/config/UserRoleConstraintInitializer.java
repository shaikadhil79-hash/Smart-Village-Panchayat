package com.ep.EPauth_server.config;

import java.util.Arrays;
import java.util.stream.Collectors;

import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import com.ep.EPauth_server.entity.Role;

@Component
@Order(0)
public class UserRoleConstraintInitializer implements CommandLineRunner {

    private final JdbcTemplate jdbcTemplate;

    public UserRoleConstraintInitializer(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public void run(String... args) {
        String allowedRoles = Arrays.stream(Role.values())
                .map(Role::name)
                .map(role -> "'" + role + "'")
                .collect(Collectors.joining(", "));

        jdbcTemplate.execute("ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check");
        jdbcTemplate.execute(
                "ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role IN (" + allowedRoles + "))");
    }
}
