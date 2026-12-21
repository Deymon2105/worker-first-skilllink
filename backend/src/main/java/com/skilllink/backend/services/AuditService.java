package com.skilllink.backend.services;

import com.skilllink.backend.models.dto.AdminAuditDto;
import com.skilllink.backend.models.dto.PageResponse;

public interface AuditService {
    void registrar(Long actorId, String accion, String entidad, Long entidadId, String detalle);
    PageResponse<AdminAuditDto> listar(int page, int size);
}
