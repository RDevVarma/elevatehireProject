package com.elevatehire.backend.config;

import com.elevatehire.backend.entities.Role;
import com.elevatehire.backend.entities.User;
import com.elevatehire.backend.repositories.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataSeeder {

    @Bean
    CommandLineRunner initDatabase(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            if (!userRepository.existsByEmail("admin@elevatehire.com")) {
                User admin = new User();
                admin.setEmail("admin@elevatehire.com");
                admin.setPassword(passwordEncoder.encode("Admin@123"));
                admin.setRole(Role.ADMIN);
                admin.setStatus("ACTIVE");
                admin.setIsApproved(true);
                userRepository.save(admin);
                System.out.println("Default Admin User created: admin@elevatehire.com / Admin@123");
            }
        };
    }
}
