package com.skilllink.backend.models.dto;

import java.util.List;

/**
 * Perfil p\u00fablico. No incluye datos de contacto ni correo: el gate de privacidad
 * se resuelve v\u00eda solicitudes de contacto.
 */
public record PerfilPublicoDto(
        Long id,
        String username,
        String nombres,
        String apellidoPaterno,
        String descripcion,
        Integer experienciaAnios,
        String resumenCv,
        List<ComunaDto> comunas,
        List<CertificacionDto> certificaciones) {
}
