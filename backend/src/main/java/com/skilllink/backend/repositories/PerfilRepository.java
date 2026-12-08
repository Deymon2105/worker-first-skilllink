package com.skilllink.backend.repositories;

import com.skilllink.backend.models.entities.Perfil;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PerfilRepository extends JpaRepository<Perfil, Long> {

    Optional<Perfil> findByPersonaId(Long personaId);

    Optional<Perfil> findByUsernameIgnoreCase(String username);

    boolean existsByUsernameIgnoreCase(String username);

    boolean existsByPersonaId(Long personaId);
}
