package com.skilllink.backend.services.impl;

import com.skilllink.backend.exceptions.ConflictoException;
import com.skilllink.backend.exceptions.RecursoNoEncontradoException;
import com.skilllink.backend.exceptions.SolicitudInvalidaException;
import com.skilllink.backend.models.dto.AdminAuditDto;
import com.skilllink.backend.models.dto.AdminCertificacionDto;
import com.skilllink.backend.models.dto.AdminMetricasDto;
import com.skilllink.backend.models.dto.AdminServicioDto;
import com.skilllink.backend.models.dto.AdminUsuarioDto;
import com.skilllink.backend.models.dto.CategoriaDto;
import com.skilllink.backend.models.dto.PageResponse;
import com.skilllink.backend.models.entities.Categoria;
import com.skilllink.backend.models.entities.Certificacion;
import com.skilllink.backend.models.entities.EstadoCertificacion;
import com.skilllink.backend.models.entities.Persona;
import com.skilllink.backend.models.entities.Rol;
import com.skilllink.backend.models.entities.Servicio;
import com.skilllink.backend.models.requests.CrearCategoriaRequest;
import com.skilllink.backend.repositories.CategoriaRepository;
import com.skilllink.backend.repositories.CertificacionRepository;
import com.skilllink.backend.repositories.PerfilRepository;
import com.skilllink.backend.repositories.PersonaRepository;
import com.skilllink.backend.repositories.ServicioRepository;
import com.skilllink.backend.repositories.SolicitudContactoRepository;
import com.skilllink.backend.services.AdminService;
import com.skilllink.backend.services.AuditService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AdminServiceImpl implements AdminService {

    private static final int MAX_PAGE_SIZE = 100;

    private final PersonaRepository personaRepository;
    private final PerfilRepository perfilRepository;
    private final ServicioRepository servicioRepository;
    private final CategoriaRepository categoriaRepository;
    private final CertificacionRepository certificacionRepository;
    private final SolicitudContactoRepository solicitudRepository;
    private final AuditService auditService;

    @Override
    @Transactional(readOnly = true)
    public PageResponse<AdminUsuarioDto> usuarios(int page, int size) {
        var p = personaRepository.findAll(pageable(page, size, Sort.by("id").descending()))
                .map(this::toUsuarioDto);
        return PageResponse.of(p);
    }

    @Override
    @Transactional
    public AdminUsuarioDto cambiarRol(Long actorId, Long personaId, String rol) {
        if (actorId.equals(personaId)) {
            throw new SolicitudInvalidaException("No podés cambiar tu propio rol");
        }
        Persona persona = persona(personaId);
        Rol nuevo;
        try { nuevo = Rol.valueOf(rol); } catch (Exception e) { throw new SolicitudInvalidaException("Rol inválido"); }
        persona.setRol(nuevo);
        auditService.registrar(actorId, "CAMBIAR_ROL", "persona", personaId, "rol=" + nuevo);
        return toUsuarioDto(persona);
    }

    @Override
    @Transactional
    public AdminUsuarioDto cambiarActivo(Long actorId, Long personaId, boolean activo) {
        if (actorId.equals(personaId)) {
            throw new SolicitudInvalidaException("No podés desactivar tu propia cuenta");
        }
        Persona persona = persona(personaId);
        persona.setActivo(activo);
        auditService.registrar(actorId, activo ? "ACTIVAR_USUARIO" : "DESACTIVAR_USUARIO", "persona", personaId, null);
        return toUsuarioDto(persona);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<AdminServicioDto> servicios(int page, int size) {
        var p = servicioRepository.findAll(pageable(page, size, Sort.by("id").descending()))
                .map(this::toServicioDto);
        return PageResponse.of(p);
    }

    private static PageRequest pageable(int page, int size, Sort sort) {
        int pagina = Math.max(page, 0);
        int tamano = Math.min(Math.max(size, 1), MAX_PAGE_SIZE);
        return PageRequest.of(pagina, tamano, sort);
    }

    @Override
    @Transactional
    public AdminServicioDto moderarServicio(Long actorId, Long servicioId, boolean activo, boolean eliminado) {
        Servicio s = servicioRepository.findById(servicioId)
                .orElseThrow(() -> new RecursoNoEncontradoException("Servicio no encontrado"));
        s.setActivo(activo);
        s.setEliminado(eliminado);
        auditService.registrar(actorId, "MODERAR_SERVICIO", "servicio", servicioId,
                "activo=" + activo + ",eliminado=" + eliminado);
        return toServicioDto(s);
    }

    @Override
    @Transactional(readOnly = true)
    public List<AdminCertificacionDto> certificacionesPendientes() {
        return certificacionRepository.findByEstadoOrderByCreatedAtAsc(EstadoCertificacion.PENDIENTE)
                .stream().map(this::toCertDto).toList();
    }

    @Override
    @Transactional
    public AdminCertificacionDto validarCertificacion(Long actorId, Long certId, EstadoCertificacion nuevo) {
        Certificacion c = certificacionRepository.findById(certId)
                .orElseThrow(() -> new RecursoNoEncontradoException("Certificación no encontrada"));
        if (nuevo == EstadoCertificacion.PENDIENTE) {
            throw new SolicitudInvalidaException("El estado debe ser APROBADA o RECHAZADA");
        }
        c.setEstado(nuevo);
        auditService.registrar(actorId, "VALIDAR_CERTIFICACION", "certificacion", certId, "estado=" + nuevo);
        return toCertDto(c);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CategoriaDto> categorias() {
        return categoriaRepository.findAll(Sort.by("nombre")).stream().map(Mappers::categoria).toList();
    }

    @Override
    @Transactional
    public CategoriaDto crearCategoria(Long actorId, CrearCategoriaRequest request) {
        String slug = request.slug().trim().toLowerCase();
        if (categoriaRepository.findBySlugIgnoreCase(slug).isPresent()) {
            throw new ConflictoException("Ya existe una categoría con ese slug");
        }
        Categoria c = new Categoria();
        c.setNombre(request.nombre().trim());
        c.setSlug(slug);
        c.setDescripcion(trimToNull(request.descripcion()));
        categoriaRepository.save(c);
        auditService.registrar(actorId, "CREAR_CATEGORIA", "categoria", c.getId(), c.getSlug());
        return Mappers.categoria(c);
    }

    @Override
    @Transactional
    public CategoriaDto actualizarCategoria(Long actorId, Long id, CrearCategoriaRequest request) {
        Categoria c = categoriaRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Categoría no encontrada"));
        String slug = request.slug().trim().toLowerCase();
        categoriaRepository.findBySlugIgnoreCase(slug).filter(o -> !o.getId().equals(id)).ifPresent(o -> {
            throw new ConflictoException("Ya existe una categoría con ese slug");
        });
        c.setNombre(request.nombre().trim());
        c.setSlug(slug);
        c.setDescripcion(trimToNull(request.descripcion()));
        auditService.registrar(actorId, "ACTUALIZAR_CATEGORIA", "categoria", id, slug);
        return Mappers.categoria(c);
    }

    @Override
    @Transactional
    public void eliminarCategoria(Long actorId, Long id) {
        Categoria c = categoriaRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Categoría no encontrada"));
        try {
            categoriaRepository.delete(c);
            categoriaRepository.flush();
            auditService.registrar(actorId, "ELIMINAR_CATEGORIA", "categoria", id, c.getSlug());
        } catch (Exception e) {
            throw new ConflictoException("No se puede eliminar: la categoría está en uso");
        }
    }

    @Override
    @Transactional(readOnly = true)
    public AdminMetricasDto metricas() {
        return new AdminMetricasDto(
                personaRepository.count(),
                perfilRepository.count(),
                servicioRepository.count(),
                solicitudRepository.count(),
                certificacionRepository.countByEstado(EstadoCertificacion.PENDIENTE));
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<AdminAuditDto> auditoria(int page, int size) {
        return auditService.listar(page, size);
    }

    private Persona persona(Long id) {
        return personaRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Usuario no encontrado"));
    }

    private AdminUsuarioDto toUsuarioDto(Persona p) {
        return new AdminUsuarioDto(p.getId(), p.getNombres(), p.getApellidoPaterno(), p.getApellidoMaterno(),
                p.getEmail(), p.getRol().name(), p.isActivo(), perfilRepository.existsByPersonaId(p.getId()));
    }

    private AdminServicioDto toServicioDto(Servicio s) {
        var perfil = s.getPerfil();
        String nombre = (perfil.getPersona().getNombres() + " " + perfil.getPersona().getApellidoPaterno()).trim();
        return new AdminServicioDto(s.getId(), s.getTitulo(), s.getCategoria().getNombre(), nombre,
                perfil.getUsername(), s.getPrecioMin(), s.getPrecioMax(), s.getMoneda(), s.isActivo(), s.isEliminado());
    }

    private AdminCertificacionDto toCertDto(Certificacion c) {
        return new AdminCertificacionDto(c.getId(), c.getPerfil().getId(), c.getPerfil().getUsername(),
                c.getNombre(), c.getEntidadEmisora(), c.getFechaEmision(), c.getUrlVerificacion(), c.getEstado().name());
    }

    private static String trimToNull(String value) {
        if (value == null) return null;
        String t = value.trim();
        return t.isEmpty() ? null : t;
    }
}
