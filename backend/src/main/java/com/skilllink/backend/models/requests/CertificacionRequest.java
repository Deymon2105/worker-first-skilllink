package com.skilllink.backend.models.requests;

import com.skilllink.backend.validation.UrlHttp;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record CertificacionRequest(
        @NotBlank @Size(max = 150) String nombre,
        @NotBlank @Size(max = 150) String entidadEmisora,
        @NotNull @PastOrPresent LocalDate fechaEmision,
        @Size(max = 500) @UrlHttp String urlVerificacion) {
}
