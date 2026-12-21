package com.skilllink.backend.models.requests;

import jakarta.validation.constraints.NotBlank;

public record ActualizarCertificacionEstadoRequest(@NotBlank String estado) {
}
