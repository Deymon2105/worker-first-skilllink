package com.skilllink.backend.models.requests;

import com.skilllink.backend.validation.UrlHttp;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public record ActualizarServicioRequest(
        @NotNull Long categoriaId,
        @NotBlank @Size(max = 150) String titulo,
        @NotBlank @Size(max = 2000) String descripcion,
        @NotNull @DecimalMin(value = "0") BigDecimal precioMin,
        @NotNull @DecimalMin(value = "0") BigDecimal precioMax,
        @Size(max = 500) @UrlHttp String imagenUrl,
        Boolean activo) {
}
