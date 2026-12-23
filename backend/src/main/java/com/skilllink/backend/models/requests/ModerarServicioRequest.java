package com.skilllink.backend.models.requests;

import jakarta.validation.constraints.NotNull;

public record ModerarServicioRequest(
        @NotNull Boolean activo,
        @NotNull Boolean eliminado) {
}
