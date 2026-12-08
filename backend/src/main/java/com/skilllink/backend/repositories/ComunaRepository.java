package com.skilllink.backend.repositories;

import com.skilllink.backend.models.entities.Comuna;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ComunaRepository extends JpaRepository<Comuna, Long> {

    List<Comuna> findByRegionIdOrderByNombreAsc(Long regionId);

    List<Comuna> findAllByOrderByNombreAsc();
}
