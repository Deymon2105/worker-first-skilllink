package com.skilllink.backend.services;

import com.skilllink.backend.models.dto.PageResponse;
import com.skilllink.backend.models.dto.ServicioDetalleDto;
import com.skilllink.backend.models.dto.ServicioResumenDto;
import com.skilllink.backend.models.requests.ActualizarServicioRequest;
import com.skilllink.backend.models.requests.CrearServicioRequest;
import java.util.List;

public interface ServicioService {

    PageResponse<ServicioResumenDto> buscar(String categoria, Long comunaId, String q, int page, int size);

    ServicioDetalleDto detalle(Long id);

    List<ServicioResumenDto> misServicios(Long personaId);

    ServicioDetalleDto crear(Long personaId, CrearServicioRequest request);

    ServicioDetalleDto actualizar(Long personaId, Long servicioId, ActualizarServicioRequest request);

    void eliminar(Long personaId, Long servicioId);
}
