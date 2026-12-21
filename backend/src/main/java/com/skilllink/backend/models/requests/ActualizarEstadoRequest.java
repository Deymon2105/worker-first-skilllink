package com.skilllink.backend.models.requests;

import jakarta.validation.constraints.NotNull;

public record ActualizarEstadoRequest(@NotNull Boolean activo) {
}
