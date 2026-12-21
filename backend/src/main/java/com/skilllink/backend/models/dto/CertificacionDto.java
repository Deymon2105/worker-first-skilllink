package com.skilllink.backend.models.dto;

import java.time.LocalDate;

public record CertificacionDto(
        Long id,
        String nombre,
        String entidadEmisora,
        LocalDate fechaEmision,
        String urlVerificacion,
        String estado) {
}
