package com.skilllink.backend.models.dto;

import java.math.BigDecimal;
import java.util.List;

public record ServicioResumenDto(
        Long id,
        String titulo,
        String descripcion,
        CategoriaDto categoria,
        BigDecimal precioMin,
        BigDecimal precioMax,
        String moneda,
        String imagenUrl,
        boolean activo,
        String perfilUsername,
        String perfilNombre,
        List<ComunaDto> comunas) {
}
