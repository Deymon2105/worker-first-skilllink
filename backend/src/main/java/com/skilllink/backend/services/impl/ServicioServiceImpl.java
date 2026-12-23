package com.skilllink.backend.services.impl;

import com.skilllink.backend.exceptions.RecursoNoEncontradoException;
import com.skilllink.backend.exceptions.SolicitudInvalidaException;
import com.skilllink.backend.models.dto.PageResponse;
import com.skilllink.backend.models.dto.ServicioDetalleDto;
import com.skilllink.backend.models.dto.ServicioResumenDto;
import com.skilllink.backend.models.entities.Categoria;
import com.skilllink.backend.models.entities.Perfil;
import com.skilllink.backend.models.entities.Servicio;
import com.skilllink.backend.models.requests.ActualizarServicioRequest;
import com.skilllink.backend.models.requests.CrearServicioRequest;
import com.skilllink.backend.repositories.CategoriaRepository;
import com.skilllink.backend.repositories.PerfilRepository;
import com.skilllink.backend.repositories.ServicioRepository;
import com.skilllink.backend.services.ServicioService;
import java.math.BigDecimal;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ServicioServiceImpl implements ServicioService {

    private static final int MAX_SIZE = 48;
    private static final int MAX_TEXTO_BUSQUEDA = 100;
    private static final int MAX_LARGO_SLUG = 50;

    private final ServicioRepository servicioRepository;
    private final PerfilRepository perfilRepository;
    private final CategoriaRepository categoriaRepository;

    @Override
    @Transactional(readOnly = true)
    public PageResponse<ServicioResumenDto> buscar(
            String categoria, Long comunaId, String q, int page, int size) {

        Long categoriaId = resolverCategoriaId(categoria);
        String texto = (q == null || q.isBlank()) ? null : limitar(q.trim(), MAX_TEXTO_BUSQUEDA);

        int pagina = Math.max(page, 0);
        int tamano = Math.min(Math.max(size, 1), MAX_SIZE);
        var pageable = PageRequest.of(pagina, tamano, Sort.by(Sort.Direction.DESC, "createdAt"));

        Page<Servicio> resultado = servicioRepository.findAll(
                especificacion(categoriaId, comunaId, texto), pageable);
        return PageResponse.of(resultado.map(Mappers::servicioResumen));
    }

    @Override
    @Transactional(readOnly = true)
    public ServicioDetalleDto detalle(Long id) {
        Servicio servicio = servicioRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Servicio no encontrado"));
        if (!servicio.isActivo() || servicio.isEliminado()) {
            throw new RecursoNoEncontradoException("Servicio no encontrado");
        }
        return Mappers.servicioDetalle(servicio);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ServicioResumenDto> misServicios(Long personaId) {
        Perfil perfil = perfilPorPersona(personaId);
        return servicioRepository.findByPerfilIdAndEliminadoFalseOrderByCreatedAtDesc(perfil.getId()).stream()
                .map(Mappers::servicioResumen)
                .toList();
    }

    @Override
    @Transactional
    public ServicioDetalleDto crear(Long personaId, CrearServicioRequest request) {
        Perfil perfil = perfilPorPersona(personaId);
        Categoria categoria = categoriaRepository.findById(request.categoriaId())
                .orElseThrow(() -> new RecursoNoEncontradoException("Categor\u00eda no encontrada"));
        validarPrecios(request.precioMin(), request.precioMax());

        Servicio servicio = new Servicio();
        servicio.setPerfil(perfil);
        servicio.setCategoria(categoria);
        servicio.setTitulo(request.titulo().trim());
        servicio.setDescripcion(request.descripcion().trim());
        servicio.setPrecioMin(request.precioMin());
        servicio.setPrecioMax(request.precioMax());
        servicio.setMoneda("CLP");
        servicio.setImagenUrl(trimToNull(request.imagenUrl()));
        servicio.setActivo(true);

        servicioRepository.save(servicio);
        return Mappers.servicioDetalle(servicio);
    }

    @Override
    @Transactional
    public ServicioDetalleDto actualizar(Long personaId, Long servicioId, ActualizarServicioRequest request) {
        Servicio servicio = servicioPropio(personaId, servicioId);
        Categoria categoria = categoriaRepository.findById(request.categoriaId())
                .orElseThrow(() -> new RecursoNoEncontradoException("Categor\u00eda no encontrada"));
        validarPrecios(request.precioMin(), request.precioMax());

        servicio.setCategoria(categoria);
        servicio.setTitulo(request.titulo().trim());
        servicio.setDescripcion(request.descripcion().trim());
        servicio.setPrecioMin(request.precioMin());
        servicio.setPrecioMax(request.precioMax());
        servicio.setImagenUrl(trimToNull(request.imagenUrl()));
        if (request.activo() != null) {
            servicio.setActivo(request.activo());
        }
        return Mappers.servicioDetalle(servicio);
    }

    @Override
    @Transactional
    public void eliminar(Long personaId, Long servicioId) {
        Servicio servicio = servicioPropio(personaId, servicioId);
        // Baja l\u00f3gica definitiva: se oculta del cat\u00e1logo y de "Mis servicios",
        // preservando el historial de solicitudes.
        servicio.setActivo(false);
        servicio.setEliminado(true);
    }

    /**
     * Construye el filtro del cat\u00e1logo de forma din\u00e1mica. Evita par\u00e1metros null
     * en JPQL, que PostgreSQL no puede tipar ("lower(bytea)").
     */
    private Specification<Servicio> especificacion(Long categoriaId, Long comunaId, String texto) {
        Specification<Servicio> spec = (root, query, cb) -> cb.and(
                cb.isTrue(root.get("activo")),
                cb.isFalse(root.get("eliminado")));

        if (categoriaId != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("categoria").get("id"), categoriaId));
        }

        if (comunaId != null) {
            spec = spec.and((root, query, cb) -> {
                var perfil = root.join("perfil");
                var comuna = perfil.join("comunas");
                return cb.equal(comuna.get("id"), comunaId);
            });
        }

        if (texto != null) {
            String patron = "%" + escaparLike(texto.toLowerCase()) + "%";
            spec = spec.and((root, query, cb) -> cb.or(
                    cb.like(cb.lower(root.get("titulo")), patron, '\\'),
                    cb.like(cb.lower(root.get("descripcion")), patron, '\\')));
        }

        return spec;
    }

    private Servicio servicioPropio(Long personaId, Long servicioId) {
        Servicio servicio = servicioRepository.findById(servicioId)
                .filter(s -> !s.isEliminado())
                .orElseThrow(() -> new RecursoNoEncontradoException("Servicio no encontrado"));
        if (!servicio.getPerfil().getPersona().getId().equals(personaId)) {
            throw new AccessDeniedException("No sos el due\u00f1o de este servicio");
        }
        return servicio;
    }

    private Perfil perfilPorPersona(Long personaId) {
        return perfilRepository.findByPersonaId(personaId)
                .orElseThrow(() -> new SolicitudInvalidaException(
                        "Primero ten\u00e9s que crear tu perfil de trabajador"));
    }

    private Long resolverCategoriaId(String categoria) {
        if (categoria == null || categoria.isBlank()) {
            return null;
        }
        String valor = categoria.trim();
        if (valor.matches("\\d{1,18}")) {
            return Long.valueOf(valor);
        }
        if (valor.length() > MAX_LARGO_SLUG) {
            throw new RecursoNoEncontradoException("Categor\u00eda no encontrada");
        }
        return categoriaRepository.findBySlugIgnoreCase(valor)
                .map(Categoria::getId)
                .orElseThrow(() -> new RecursoNoEncontradoException(
                        "Categor\u00eda no encontrada: " + valor));
    }

    private static String limitar(String valor, int max) {
        return valor.length() <= max ? valor : valor.substring(0, max);
    }

    private static String escaparLike(String valor) {
        return valor.replace("\\", "\\\\")
                .replace("%", "\\%")
                .replace("_", "\\_");
    }

    private static void validarPrecios(BigDecimal min, BigDecimal max) {
        if (max.compareTo(min) < 0) {
            throw new SolicitudInvalidaException(
                    "El precio m\u00e1ximo no puede ser menor que el precio m\u00ednimo");
        }
    }

    private static String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
