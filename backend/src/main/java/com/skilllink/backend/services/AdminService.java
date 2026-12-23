package com.skilllink.backend.services;

import com.skilllink.backend.models.dto.AdminAuditDto;
import com.skilllink.backend.models.dto.AdminCertificacionDto;
import com.skilllink.backend.models.dto.AdminMetricasDto;
import com.skilllink.backend.models.dto.AdminServicioDto;
import com.skilllink.backend.models.dto.AdminUsuarioDto;
import com.skilllink.backend.models.dto.CategoriaDto;
import com.skilllink.backend.models.dto.PageResponse;
import com.skilllink.backend.models.entities.EstadoCertificacion;
import com.skilllink.backend.models.requests.CrearCategoriaRequest;
import java.util.List;

public interface AdminService {
    PageResponse<AdminUsuarioDto> usuarios(int page, int size);
    AdminUsuarioDto cambiarRol(Long actorId, Long personaId, String rol);
    AdminUsuarioDto cambiarActivo(Long actorId, Long personaId, boolean activo);

    PageResponse<AdminServicioDto> servicios(int page, int size);
    AdminServicioDto moderarServicio(Long actorId, Long servicioId, boolean activo, boolean eliminado);

    List<AdminCertificacionDto> certificacionesPendientes();
    AdminCertificacionDto validarCertificacion(Long actorId, Long certId, EstadoCertificacion estado);

    List<CategoriaDto> categorias();
    CategoriaDto crearCategoria(Long actorId, CrearCategoriaRequest request);
    CategoriaDto actualizarCategoria(Long actorId, Long id, CrearCategoriaRequest request);
    void eliminarCategoria(Long actorId, Long id);

    AdminMetricasDto metricas();
    PageResponse<AdminAuditDto> auditoria(int page, int size);
}
