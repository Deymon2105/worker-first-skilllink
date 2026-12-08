package com.skilllink.backend.models.dto;

import java.util.List;

public record PerfilPaginaDto(
        PerfilPublicoDto perfil,
        List<ServicioResumenDto> servicios) {
}
