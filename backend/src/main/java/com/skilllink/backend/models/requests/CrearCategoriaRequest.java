package com.skilllink.backend.models.requests;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CrearCategoriaRequest(
        @NotBlank @Size(max = 100) String nombre,
        @NotBlank
        @Size(max = 50)
        @Pattern(regexp = "(?i)^[a-z0-9]+(?:-[a-z0-9]+)*$",
                message = "El slug solo puede tener letras, n\u00fameros y guiones simples entre palabras")
        String slug,
        @Size(max = 2000) String descripcion) {
}
