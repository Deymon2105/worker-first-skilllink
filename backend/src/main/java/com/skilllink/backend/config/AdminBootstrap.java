package com.skilllink.backend.config;

import com.skilllink.backend.models.entities.Persona;
import com.skilllink.backend.models.entities.Rol;
import com.skilllink.backend.repositories.PersonaRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.core.annotation.Order;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@Order(1)
@Profile("!prod")
@RequiredArgsConstructor
@Slf4j
public class AdminBootstrap implements ApplicationRunner {

    private final PersonaRepository personaRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        String email = "g.deyym2196@gmail.com";
        String password = "Deyy_Admin*210501";
        personaRepository.findByEmailIgnoreCase(email).ifPresentOrElse(p -> {
            p.setRol(Rol.ADMIN);
            p.setActivo(true);
            p.setPasswordHash(passwordEncoder.encode(password));
            personaRepository.save(p);
            log.info("Cuenta admin configurada: {}", email);
        }, () -> {
            Persona admin = new Persona();
            admin.setNombres("Deymon");
            admin.setApellidoPaterno("Admin");
            admin.setEmail(email);
            admin.setPasswordHash(passwordEncoder.encode(password));
            admin.setRol(Rol.ADMIN);
            admin.setActivo(true);
            personaRepository.save(admin);
            log.info("Cuenta admin creada: {}", email);
        });
    }
}
