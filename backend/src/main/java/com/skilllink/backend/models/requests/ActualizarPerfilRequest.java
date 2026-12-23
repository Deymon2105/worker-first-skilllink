package com.skilllink.backend.models.requests;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.util.List;

public record ActualizarPerfilRequest(
        @NotBlank
        @Pattern(regexp = "^[a-z0-9-]{3,50}$",
                message = "El username debe tener de 3 a 50 caracteres: min\u00fasculas, n\u00fameros o guiones")
        String username,
        @Size(max = 2000) String descripcion,
        @Min(0) @Max(70) Integer experienciaAnios,
        @Size(max = 4000) String resumenCv,
        @NotEmpty(message = "Debes elegir al menos una comuna de cobertura")
        @Size(max = 346, message = "Demasiadas comunas seleccionadas")
        List<@NotNull @Positive Long> comunasIds,
        @Size(max = 50, message = "Demasiadas certificaciones")
        List<@Valid @NotNull CertificacionRequest> certificaciones) {
}
