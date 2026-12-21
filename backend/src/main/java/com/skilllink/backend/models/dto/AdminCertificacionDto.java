package com.skilllink.backend.models.dto;

import java.time.LocalDate;

public record AdminCertificacionDto(
        Long id,
        Long perfilId,
        String username,
        String nombre,
        String entidadEmisora,
        LocalDate fechaEmision,
        String urlVerificacion,
        String estado) {
}
