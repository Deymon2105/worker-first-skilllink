package com.skilllink.backend.controller;

import com.skilllink.backend.auth.CurrentUser;
import com.skilllink.backend.models.dto.SolicitudDto;
import com.skilllink.backend.models.requests.ActualizarSolicitudRequest;
import com.skilllink.backend.services.SolicitudService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/solicitudes")
@RequiredArgsConstructor
public class SolicitudController {

    private final SolicitudService solicitudService;
    private final CurrentUser currentUser;

    @GetMapping("/recibidas")
    public List<SolicitudDto> recibidas() {
        return solicitudService.recibidas(currentUser.id());
    }

    @GetMapping("/enviadas")
    public List<SolicitudDto> enviadas() {
        return solicitudService.enviadas(currentUser.id());
    }

    @PatchMapping("/{id}")
    public SolicitudDto responder(
            @PathVariable Long id, @Valid @RequestBody ActualizarSolicitudRequest request) {
        return solicitudService.responder(currentUser.id(), id, request);
    }
}
