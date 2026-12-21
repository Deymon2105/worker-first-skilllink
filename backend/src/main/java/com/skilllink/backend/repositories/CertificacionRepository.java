package com.skilllink.backend.repositories;

import com.skilllink.backend.models.entities.Certificacion;
import com.skilllink.backend.models.entities.EstadoCertificacion;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CertificacionRepository extends JpaRepository<Certificacion, Long> {
    List<Certificacion> findByEstadoOrderByCreatedAtAsc(EstadoCertificacion estado);
    long countByEstado(EstadoCertificacion estado);
}
