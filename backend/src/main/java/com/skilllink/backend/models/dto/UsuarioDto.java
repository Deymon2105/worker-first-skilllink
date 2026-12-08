package com.skilllink.backend.models.dto;

public record UsuarioDto(
        Long id,
        String nombres,
        String apellidoPaterno,
        String apellidoMaterno,
        String email,
        String telefono,
        String rol,
        boolean tienePerfil,
        String username) {
}
