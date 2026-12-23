package com.skilllink.backend.models.requests;

import com.skilllink.backend.models.entities.EstadoCertificacion;
import jakarta.validation.constraints.NotNull;

public record ActualizarCertificacionEstadoRequest(@NotNull EstadoCertificacion estado) {
}
