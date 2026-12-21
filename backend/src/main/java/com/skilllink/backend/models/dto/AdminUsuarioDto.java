package com.skilllink.backend.models.dto;

public record AdminUsuarioDto(
        Long id,
        String nombres,
        String apellidoPaterno,
        String apellidoMaterno,
        String email,
        String rol,
        boolean activo,
        boolean tienePerfil) {
}
