package com.skilllink.backend.models.dto;

/**
 * Datos de contacto expuestos SOLO cuando la solicitud fue aceptada.
 */
public record ContactoDto(
        String nombres,
        String apellidoPaterno,
        String email,
        String telefono,
        String username) {
}
