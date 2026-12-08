package com.skilllink.backend.models.dto;

public record AuthResponse(
        String accessToken,
        String tokenType,
        long expiresIn,
        UsuarioDto usuario) {
}
