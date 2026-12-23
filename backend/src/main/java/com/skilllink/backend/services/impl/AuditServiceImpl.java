package com.skilllink.backend.services.impl;

import com.skilllink.backend.models.dto.AdminAuditDto;
import com.skilllink.backend.models.dto.PageResponse;
import com.skilllink.backend.models.entities.AuditLog;
import com.skilllink.backend.repositories.AuditLogRepository;
import com.skilllink.backend.repositories.PersonaRepository;
import com.skilllink.backend.services.AuditService;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuditServiceImpl implements AuditService {

    private static final int MAX_PAGE_SIZE = 100;

    private final AuditLogRepository repository;
    private final PersonaRepository personaRepository;

    @Override
    @Transactional(readOnly = true)
    public PageResponse<AdminAuditDto> listar(int page, int size) {
        int numeroPagina = Math.max(page, 0);
        int tamano = Math.min(Math.max(size, 1), MAX_PAGE_SIZE);
        var pagina = repository.findAll(PageRequest.of(numeroPagina, tamano, Sort.by("id").descending()));
        List<Long> ids = pagina.getContent().stream().map(AuditLog::getActorId).distinct().toList();
        Map<Long, String> emails = personaRepository.findAllById(ids).stream()
                .collect(Collectors.toMap(p -> p.getId(), p -> p.getEmail(), (a, b) -> a));
        return PageResponse.of(pagina.map(log -> new AdminAuditDto(
                log.getId(), log.getActorId(), emails.getOrDefault(log.getActorId(), "(eliminado)"),
                log.getAccion(), log.getEntidad(), log.getEntidadId(), log.getDetalle(), log.getCreatedAt())));
    }

    @Override
    @Transactional
    public void registrar(Long actorId, String accion, String entidad, Long entidadId, String detalle) {
        AuditLog log = new AuditLog();
        log.setActorId(actorId);
        log.setAccion(accion);
        log.setEntidad(entidad);
        log.setEntidadId(entidadId);
        log.setDetalle(detalle);
        repository.save(log);
    }
}
