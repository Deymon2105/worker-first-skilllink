package com.skilllink.backend.auth;

/**
 * Principal autenticado a partir del JWT. No contiene la entidad Persona para
 * no forzar una consulta a la base en cada request.
 */
public record UserPrincipal(Long id, String email, String rol) {
}
