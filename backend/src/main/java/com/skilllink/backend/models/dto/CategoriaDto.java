package com.skilllink.backend.models.dto;

public record CategoriaDto(
        Long id,
        String nombre,
        String slug,
        String descripcion) {
}
