package com.skilllink.backend.repositories;

import com.skilllink.backend.models.entities.Categoria;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CategoriaRepository extends JpaRepository<Categoria, Long> {

    List<Categoria> findAllByActivoTrueOrderByNombreAsc();

    Optional<Categoria> findBySlugIgnoreCase(String slug);
}
