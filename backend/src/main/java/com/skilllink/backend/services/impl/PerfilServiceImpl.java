package com.skilllink.backend.services.impl;

import com.skilllink.backend.exceptions.ConflictoException;
import com.skilllink.backend.exceptions.RecursoNoEncontradoException;
import com.skilllink.backend.exceptions.SolicitudInvalidaException;
import com.skilllink.backend.models.dto.PerfilPaginaDto;
import com.skilllink.backend.models.dto.PerfilPublicoDto;
import com.skilllink.backend.models.entities.Certificacion;
import com.skilllink.backend.models.entities.Comuna;
import com.skilllink.backend.models.entities.Perfil;
import com.skilllink.backend.models.entities.Persona;
import com.skilllink.backend.models.requests.CertificacionRequest;
import com.skilllink.backend.models.requests.CrearPerfilRequest;
import com.skilllink.backend.models.requests.ActualizarPerfilRequest;
import com.skilllink.backend.repositories.ComunaRepository;
import com.skilllink.backend.repositories.PerfilRepository;
import com.skilllink.backend.repositories.PersonaRepository;
import com.skilllink.backend.repositories.ServicioRepository;
import com.skilllink.backend.services.PerfilService;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class PerfilServiceImpl implements PerfilService {

    private final PerfilRepository perfilRepository;
    private final PersonaRepository personaRepository;
    private final ComunaRepository comunaRepository;
    private final ServicioRepository servicioRepository;

    @Override
    @Transactional(readOnly = true)
    public PerfilPaginaDto obtenerPublico(String username) {
        Perfil perfil = perfilRepository.findByUsernameIgnoreCase(username)
                .orElseThrow(() -> new RecursoNoEncontradoException("Perfil no encontrado"));
        return new PerfilPaginaDto(
                Mappers.perfil(perfil),
                servicioRepository.findByPerfilIdAndActivoTrueAndEliminadoFalseOrderByCreatedAtDesc(perfil.getId())
                        .stream()
                        .map(Mappers::servicioResumen)
                        .toList());
    }

    @Override
    @Transactional(readOnly = true)
    public PerfilPublicoDto obtenerMio(Long personaId) {
        return Mappers.perfil(perfilPorPersona(personaId), true);
    }

    @Override
    @Transactional
    public PerfilPublicoDto crear(Long personaId, CrearPerfilRequest request) {
        if (perfilRepository.existsByPersonaId(personaId)) {
            throw new ConflictoException("Ya ten\u00e9s un perfil de trabajador");
        }
        String username = normalizar(request.username());
        if (perfilRepository.existsByUsernameIgnoreCase(username)) {
            throw new ConflictoException("Ese username ya est\u00e1 en uso");
        }
        Persona persona = personaRepository.findById(personaId)
                .orElseThrow(() -> new RecursoNoEncontradoException("Cuenta no encontrada"));

        Perfil perfil = new Perfil();
        perfil.setPersona(persona);
        aplicar(perfil, username, request.descripcion(), request.experienciaAnios(),
                request.resumenCv(), request.comunasIds(), request.certificaciones());

        perfilRepository.save(perfil);
        return Mappers.perfil(perfil, true);
    }

    @Override
    @Transactional
    public PerfilPublicoDto actualizar(Long personaId, ActualizarPerfilRequest request) {
        Perfil perfil = perfilPorPersona(personaId);
        String username = normalizar(request.username());

        perfilRepository.findByUsernameIgnoreCase(username)
                .filter(otro -> !otro.getId().equals(perfil.getId()))
                .ifPresent(otro -> {
                    throw new ConflictoException("Ese username ya est\u00e1 en uso");
                });

        aplicar(perfil, username, request.descripcion(), request.experienciaAnios(),
                request.resumenCv(), request.comunasIds(), request.certificaciones());

        return Mappers.perfil(perfil, true);
    }

    private void aplicar(
            Perfil perfil,
            String username,
            String descripcion,
            Integer experienciaAnios,
            String resumenCv,
            List<Long> comunasIds,
            List<CertificacionRequest> certificaciones) {

        perfil.setUsername(username);
        perfil.setDescripcion(trimToNull(descripcion));
        perfil.setExperienciaAnios(experienciaAnios);
        perfil.setResumenCv(trimToNull(resumenCv));

        perfil.getComunas().clear();
        perfil.getComunas().addAll(resolverComunas(comunasIds));

        perfil.getCertificaciones().clear();
        if (certificaciones != null) {
            for (CertificacionRequest c : certificaciones) {
                Certificacion certificacion = new Certificacion();
                certificacion.setPerfil(perfil);
                certificacion.setNombre(c.nombre().trim());
                certificacion.setEntidadEmisora(c.entidadEmisora().trim());
                certificacion.setFechaEmision(c.fechaEmision());
                certificacion.setUrlVerificacion(trimToNull(c.urlVerificacion()));
                perfil.getCertificaciones().add(certificacion);
            }
        }
    }

    private Set<Comuna> resolverComunas(List<Long> ids) {
        if (ids == null || ids.isEmpty()) {
            throw new SolicitudInvalidaException("Debes elegir al menos una comuna de cobertura");
        }
        Set<Long> distintos = new LinkedHashSet<>(ids);
        List<Comuna> comunas = comunaRepository.findAllById(distintos);
        if (comunas.size() != distintos.size()) {
            throw new SolicitudInvalidaException("Hay comunas que no existen");
        }
        return new LinkedHashSet<>(comunas);
    }

    private Perfil perfilPorPersona(Long personaId) {
        return perfilRepository.findByPersonaId(personaId)
                .orElseThrow(() -> new RecursoNoEncontradoException(
                        "Todav\u00eda no ten\u00e9s perfil de trabajador"));
    }

    private static String normalizar(String username) {
        return username.trim().toLowerCase();
    }

    private static String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
