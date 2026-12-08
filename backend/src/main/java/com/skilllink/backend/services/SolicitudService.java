package com.skilllink.backend.services;

import com.skilllink.backend.models.dto.SolicitudDto;
import com.skilllink.backend.models.requests.ActualizarSolicitudRequest;
import com.skilllink.backend.models.requests.CrearSolicitudRequest;
import java.util.List;

public interface SolicitudService {

    SolicitudDto crear(Long personaId, Long servicioId, CrearSolicitudRequest request);

    List<SolicitudDto> recibidas(Long personaId);

    List<SolicitudDto> enviadas(Long personaId);

    SolicitudDto responder(Long personaId, Long solicitudId, ActualizarSolicitudRequest request);
}
