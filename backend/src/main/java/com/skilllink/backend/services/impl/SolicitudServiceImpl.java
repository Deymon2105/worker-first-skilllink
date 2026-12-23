package com.skilllink.backend.services.impl;

import com.skilllink.backend.auth.RequestRateLimiter;
import com.skilllink.backend.exceptions.ConflictoException;
import com.skilllink.backend.exceptions.RecursoNoEncontradoException;
import com.skilllink.backend.exceptions.SolicitudInvalidaException;
import com.skilllink.backend.models.dto.ContactoDto;
import com.skilllink.backend.models.dto.SolicitudDto;
import com.skilllink.backend.models.entities.EstadoSolicitud;
import com.skilllink.backend.models.entities.Persona;
import com.skilllink.backend.models.entities.Servicio;
import com.skilllink.backend.models.entities.SolicitudContacto;
import com.skilllink.backend.models.requests.ActualizarSolicitudRequest;
import com.skilllink.backend.models.requests.CrearSolicitudRequest;
import com.skilllink.backend.repositories.PersonaRepository;
import com.skilllink.backend.repositories.ServicioRepository;
import com.skilllink.backend.repositories.SolicitudContactoRepository;
import com.skilllink.backend.services.SolicitudService;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class SolicitudServiceImpl implements SolicitudService {

    private static final int MAX_SOLICITUDES_POR_HORA = 20;
    private static final Duration VENTANA_SOLICITUDES = Duration.ofHours(1);

    private final SolicitudContactoRepository solicitudRepository;
    private final ServicioRepository servicioRepository;
    private final PersonaRepository personaRepository;
    private final RequestRateLimiter requestRateLimiter;

    @Override
    @Transactional
    public SolicitudDto crear(Long personaId, Long servicioId, CrearSolicitudRequest request) {
        requestRateLimiter.verificar(
                "solicitud:" + personaId, MAX_SOLICITUDES_POR_HORA, VENTANA_SOLICITUDES,
                "Demasiadas solicitudes enviadas. Probá más tarde.");

        Servicio servicio = servicioRepository.findById(servicioId)
                .orElseThrow(() -> new RecursoNoEncontradoException("Servicio no encontrado"));

        if (!servicio.isActivo() || servicio.isEliminado()) {
            throw new SolicitudInvalidaException("El servicio ya no est\u00e1 disponible");
        }
        if (servicio.getPerfil().getPersona().getId().equals(personaId)) {
            throw new SolicitudInvalidaException("No pod\u00e9s solicitar contacto sobre tu propio servicio");
        }
        if (solicitudRepository.existsByServicioIdAndSolicitanteIdAndEstado(
                servicioId, personaId, EstadoSolicitud.PENDIENTE)) {
            throw new ConflictoException("Ya ten\u00e9s una solicitud pendiente para este servicio");
        }

        Persona solicitante = personaRepository.findById(personaId)
                .orElseThrow(() -> new RecursoNoEncontradoException("Cuenta no encontrada"));

        SolicitudContacto solicitud = new SolicitudContacto();
        solicitud.setServicio(servicio);
        solicitud.setSolicitante(solicitante);
        solicitud.setMensaje(request.mensaje().trim());
        solicitud.setEstado(EstadoSolicitud.PENDIENTE);
        solicitudRepository.save(solicitud);

        return aDto(solicitud, personaId);
    }

    @Override
    @Transactional(readOnly = true)
    public List<SolicitudDto> recibidas(Long personaId) {
        return solicitudRepository.findByServicioPerfilPersonaIdOrderByCreatedAtDesc(personaId).stream()
                .map(s -> aDto(s, personaId))
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<SolicitudDto> enviadas(Long personaId) {
        return solicitudRepository.findBySolicitanteIdOrderByCreatedAtDesc(personaId).stream()
                .map(s -> aDto(s, personaId))
                .toList();
    }

    @Override
    @Transactional
    public SolicitudDto responder(Long personaId, Long solicitudId, ActualizarSolicitudRequest request) {
        SolicitudContacto solicitud = solicitudRepository.findById(solicitudId)
                .orElseThrow(() -> new RecursoNoEncontradoException("Solicitud no encontrada"));

        if (!solicitud.getServicio().getPerfil().getPersona().getId().equals(personaId)) {
            throw new AccessDeniedException("Solo el due\u00f1o del servicio puede responder");
        }
        if (solicitud.getEstado() != EstadoSolicitud.PENDIENTE) {
            throw new ConflictoException("La solicitud ya fue respondida");
        }
        if (request.estado() == EstadoSolicitud.PENDIENTE) {
            throw new SolicitudInvalidaException("El estado debe ser ACEPTADA o RECHAZADA");
        }

        solicitud.setEstado(request.estado());
        solicitud.setRespondedAt(LocalDateTime.now());
        return aDto(solicitud, personaId);
    }

    private SolicitudDto aDto(SolicitudContacto solicitud, Long personaId) {
        boolean soySolicitante = solicitud.getSolicitante().getId().equals(personaId);
        ContactoDto contacto = null;

        if (solicitud.getEstado() == EstadoSolicitud.ACEPTADA) {
            if (soySolicitante) {
                Persona trabajador = solicitud.getServicio().getPerfil().getPersona();
                contacto = new ContactoDto(
                        trabajador.getNombres(),
                        trabajador.getApellidoPaterno(),
                        trabajador.getEmail(),
                        trabajador.getTelefono(),
                        solicitud.getServicio().getPerfil().getUsername());
            } else {
                Persona cliente = solicitud.getSolicitante();
                contacto = new ContactoDto(
                        cliente.getNombres(),
                        cliente.getApellidoPaterno(),
                        cliente.getEmail(),
                        cliente.getTelefono(),
                        null);
            }
        }

        return new SolicitudDto(
                solicitud.getId(),
                solicitud.getServicio().getId(),
                solicitud.getServicio().getTitulo(),
                solicitud.getServicio().getImagenUrl(),
                solicitud.getMensaje(),
                solicitud.getEstado().name(),
                solicitud.getCreatedAt(),
                solicitud.getRespondedAt(),
                solicitud.getSolicitante().getNombres() + " " + solicitud.getSolicitante().getApellidoPaterno(),
                soySolicitante,
                contacto);
    }
}
