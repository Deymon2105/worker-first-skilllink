package com.skilllink.backend.controller;

import com.skilllink.backend.auth.CurrentUser;
import com.skilllink.backend.models.dto.PageResponse;
import com.skilllink.backend.models.dto.ServicioDetalleDto;
import com.skilllink.backend.models.dto.ServicioResumenDto;
import com.skilllink.backend.models.dto.SolicitudDto;
import com.skilllink.backend.models.requests.ActualizarServicioRequest;
import com.skilllink.backend.models.requests.CrearServicioRequest;
import com.skilllink.backend.models.requests.CrearSolicitudRequest;
import com.skilllink.backend.services.ServicioService;
import com.skilllink.backend.services.SolicitudService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/servicios")
@RequiredArgsConstructor
public class ServicioController {

    private final ServicioService servicioService;
    private final SolicitudService solicitudService;
    private final CurrentUser currentUser;

    @GetMapping
    public PageResponse<ServicioResumenDto> buscar(
            @RequestParam(required = false) String categoria,
            @RequestParam(required = false) Long comuna,
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        return servicioService.buscar(categoria, comuna, q, page, size);
    }

    @GetMapping("/mios")
    public List<ServicioResumenDto> mios() {
        return servicioService.misServicios(currentUser.id());
    }

    @GetMapping("/{id}")
    public ServicioDetalleDto detalle(@PathVariable Long id) {
        return servicioService.detalle(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ServicioDetalleDto crear(@Valid @RequestBody CrearServicioRequest request) {
        return servicioService.crear(currentUser.id(), request);
    }

    @PutMapping("/{id}")
    public ServicioDetalleDto actualizar(
            @PathVariable Long id, @Valid @RequestBody ActualizarServicioRequest request) {
        return servicioService.actualizar(currentUser.id(), id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable Long id) {
        servicioService.eliminar(currentUser.id(), id);
    }

    @PostMapping("/{id}/solicitudes")
    @ResponseStatus(HttpStatus.CREATED)
    public SolicitudDto solicitarContacto(
            @PathVariable Long id, @Valid @RequestBody CrearSolicitudRequest request) {
        return solicitudService.crear(currentUser.id(), id, request);
    }
}
