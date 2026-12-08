package com.skilllink.backend.services;

import com.skilllink.backend.models.dto.PerfilPaginaDto;
import com.skilllink.backend.models.dto.PerfilPublicoDto;
import com.skilllink.backend.models.requests.ActualizarPerfilRequest;
import com.skilllink.backend.models.requests.CrearPerfilRequest;

public interface PerfilService {

    PerfilPaginaDto obtenerPublico(String username);

    PerfilPublicoDto obtenerMio(Long personaId);

    PerfilPublicoDto crear(Long personaId, CrearPerfilRequest request);

    PerfilPublicoDto actualizar(Long personaId, ActualizarPerfilRequest request);
}
