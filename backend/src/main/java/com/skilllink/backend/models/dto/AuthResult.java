package com.skilllink.backend.models.dto;

/**
 * Resultado interno de auth: el access token va en el body y el refresh token
 * en una cookie HttpOnly que maneja el controlador.
 */
public record AuthResult(AuthResponse response, String refreshToken) {
}
