package com.skilllink.backend.models.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record ServicioDetalleDto(
        Long id,
        String titulo,
        String descripcion,
        CategoriaDto categoria,
        BigDecimal precioMin,
        BigDecimal precioMax,
        String moneda,
        String imagenUrl,
        boolean activo,
        LocalDateTime createdAt,
        PerfilPublicoDto perfil) {
}
