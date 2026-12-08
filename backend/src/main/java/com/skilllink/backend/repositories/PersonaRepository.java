package com.skilllink.backend.repositories;

import com.skilllink.backend.models.entities.Persona;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PersonaRepository extends JpaRepository<Persona, Long> {

    Optional<Persona> findByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCase(String email);
}
