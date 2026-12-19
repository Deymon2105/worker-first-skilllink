package com.skilllink.backend.repositories;

import com.skilllink.backend.models.entities.Servicio;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface ServicioRepository
        extends JpaRepository<Servicio, Long>, JpaSpecificationExecutor<Servicio> {

    List<Servicio> findByPerfilIdAndActivoTrueAndEliminadoFalseOrderByCreatedAtDesc(Long perfilId);

    List<Servicio> findByPerfilIdAndEliminadoFalseOrderByCreatedAtDesc(Long perfilId);

    long countByPerfilIdAndActivoTrueAndEliminadoFalse(Long perfilId);
}
