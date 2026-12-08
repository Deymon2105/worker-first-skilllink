package com.skilllink.backend.models.dto;

import java.time.LocalDateTime;

public record SolicitudDto(
        Long id,
        Long servicioId,
        String servicioTitulo,
        String servicioImagenUrl,
        String mensaje,
        String estado,
        LocalDateTime createdAt,
        LocalDateTime respondedAt,
        String solicitanteNombre,
        boolean soySolicitante,
        ContactoDto contacto) {
}
