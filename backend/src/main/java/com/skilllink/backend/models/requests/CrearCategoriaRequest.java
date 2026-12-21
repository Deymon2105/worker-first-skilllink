package com.skilllink.backend.models.requests;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CrearCategoriaRequest(
        @NotBlank @Size(max = 100) String nombre,
        @NotBlank @Size(max = 100) String slug,
        @Size(max = 500) String iconoUrl) {
}
