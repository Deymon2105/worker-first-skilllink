package com.skilllink.backend.models.dto;

public record AdminMetricasDto(
        long usuarios,
        long perfiles,
        long servicios,
        long solicitudes,
        long certificacionesPendientes) {
}
