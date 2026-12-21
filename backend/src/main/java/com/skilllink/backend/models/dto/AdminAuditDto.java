package com.skilllink.backend.models.dto;

import java.time.LocalDateTime;

public record AdminAuditDto(
        Long id,
        Long actorId,
        String actorEmail,
        String accion,
        String entidad,
        Long entidadId,
        String detalle,
        LocalDateTime createdAt) {
}
