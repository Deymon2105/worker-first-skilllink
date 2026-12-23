package com.skilllink.backend.models.requests;

import com.skilllink.backend.validation.UrlHttp;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public record CrearServicioRequest(
        @NotNull Long categoriaId,
        @NotBlank @Size(max = 150) String titulo,
        @NotBlank @Size(max = 2000) String descripcion,
        @NotNull @DecimalMin(value = "0", message = "El precio m\u00ednimo no puede ser negativo") BigDecimal precioMin,
        @NotNull @DecimalMin(value = "0", message = "El precio m\u00e1ximo no puede ser negativo") BigDecimal precioMax,
        @Size(max = 500) @UrlHttp String imagenUrl) {
}
