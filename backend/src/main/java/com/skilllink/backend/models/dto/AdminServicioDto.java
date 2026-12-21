package com.skilllink.backend.models.dto;

import java.math.BigDecimal;

public record AdminServicioDto(
        Long id,
        String titulo,
        String categoria,
        String trabajador,
        String username,
        BigDecimal precioMin,
        BigDecimal precioMax,
        String moneda,
        boolean activo,
        boolean eliminado) {
}
