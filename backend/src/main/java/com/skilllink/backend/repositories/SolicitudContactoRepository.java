package com.skilllink.backend.repositories;

import com.skilllink.backend.models.entities.SolicitudContacto;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SolicitudContactoRepository extends JpaRepository<SolicitudContacto, Long> {

    List<SolicitudContacto> findByServicioPerfilPersonaIdOrderByCreatedAtDesc(Long personaId);

    List<SolicitudContacto> findBySolicitanteIdOrderByCreatedAtDesc(Long solicitanteId);

    boolean existsByServicioIdAndSolicitanteIdAndEstado(
            Long servicioId, Long solicitanteId, com.skilllink.backend.models.entities.EstadoSolicitud estado);
}
