package com.skilllink.backend.models.requests;

import com.skilllink.backend.models.entities.EstadoSolicitud;
import jakarta.validation.constraints.NotNull;

public record ActualizarSolicitudRequest(
        @NotNull EstadoSolicitud estado) {
}
