package com.skilllink.backend.services.impl;

import com.skilllink.backend.models.dto.CategoriaDto;
import com.skilllink.backend.models.dto.CertificacionDto;
import com.skilllink.backend.models.dto.ComunaDto;
import com.skilllink.backend.models.dto.PerfilPublicoDto;
import com.skilllink.backend.models.dto.ServicioDetalleDto;
import com.skilllink.backend.models.dto.ServicioResumenDto;
import com.skilllink.backend.models.entities.Categoria;
import com.skilllink.backend.models.entities.Certificacion;
import com.skilllink.backend.models.entities.Comuna;
import com.skilllink.backend.models.entities.Perfil;
import com.skilllink.backend.models.entities.Servicio;
import java.util.Collection;
import java.util.Comparator;
import java.util.List;

/** Conversi\u00f3n entidad -> DTO. Centralizada para no exponer entidades JPA. */
final class Mappers {

    private Mappers() {
    }

    static CategoriaDto categoria(Categoria c) {
        return new CategoriaDto(c.getId(), c.getNombre(), c.getSlug(), c.getDescripcion());
    }

    static ComunaDto comuna(Comuna c) {
        return new ComunaDto(c.getId(), c.getNombre());
    }

    static List<ComunaDto> comunas(Collection<Comuna> comunas) {
        return comunas.stream()
                .sorted(Comparator.comparing(Comuna::getNombre))
                .map(Mappers::comuna)
                .toList();
    }

    static CertificacionDto certificacion(Certificacion c) {
        return new CertificacionDto(
                c.getId(), c.getNombre(), c.getEntidadEmisora(),
                c.getFechaEmision(), c.getUrlVerificacion(),
                c.getEstado() != null ? c.getEstado().name() : "PENDIENTE");
    }

    static PerfilPublicoDto perfil(Perfil p) {
        return perfil(p, false);
    }

    /** @param incluirTodasCertificaciones true para el dueño (ve estado); false para público (solo aprobadas). */
    static PerfilPublicoDto perfil(Perfil p, boolean incluirTodasCertificaciones) {
        var certs = p.getCertificaciones().stream()
                .filter(c -> incluirTodasCertificaciones
                        || c.getEstado() == com.skilllink.backend.models.entities.EstadoCertificacion.APROBADA)
                .map(Mappers::certificacion)
                .toList();
        return new PerfilPublicoDto(
                p.getId(),
                p.getUsername(),
                p.getPersona().getNombres(),
                p.getPersona().getApellidoPaterno(),
                p.getDescripcion(),
                p.getExperienciaAnios(),
                p.getResumenCv(),
                comunas(p.getComunas()),
                certs);
    }

    static ServicioResumenDto servicioResumen(Servicio s) {
        return new ServicioResumenDto(
                s.getId(),
                s.getTitulo(),
                s.getDescripcion(),
                categoria(s.getCategoria()),
                s.getPrecioMin(),
                s.getPrecioMax(),
                s.getMoneda(),
                s.getImagenUrl(),
                s.isActivo(),
                s.getPerfil().getUsername(),
                s.getPerfil().getPersona().getNombres(),
                comunas(s.getPerfil().getComunas()));
    }

    static ServicioDetalleDto servicioDetalle(Servicio s) {
        return new ServicioDetalleDto(
                s.getId(),
                s.getTitulo(),
                s.getDescripcion(),
                categoria(s.getCategoria()),
                s.getPrecioMin(),
                s.getPrecioMax(),
                s.getMoneda(),
                s.getImagenUrl(),
                s.isActivo(),
                s.getCreatedAt(),
                perfil(s.getPerfil()));
    }
}
