package com.skilllink.backend.models.requests;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CrearSolicitudRequest(
        @NotBlank @Size(max = 2000) String mensaje) {
}
