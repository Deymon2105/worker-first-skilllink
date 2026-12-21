package com.skilllink.backend.controller.admin;

import com.skilllink.backend.auth.CurrentUser;
import com.skilllink.backend.models.dto.AdminAuditDto;
import com.skilllink.backend.models.dto.AdminCertificacionDto;
import com.skilllink.backend.models.dto.AdminMetricasDto;
import com.skilllink.backend.models.dto.AdminServicioDto;
import com.skilllink.backend.models.dto.AdminUsuarioDto;
import com.skilllink.backend.models.dto.CategoriaDto;
import com.skilllink.backend.models.dto.PageResponse;
import com.skilllink.backend.models.requests.ActualizarCertificacionEstadoRequest;
import com.skilllink.backend.models.requests.ActualizarEstadoRequest;
import com.skilllink.backend.models.requests.ActualizarRolRequest;
import com.skilllink.backend.models.requests.CrearCategoriaRequest;
import com.skilllink.backend.services.AdminService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;
    private final CurrentUser currentUser;

    @GetMapping("/metricas")
    public AdminMetricasDto metricas() { return adminService.metricas(); }

    @GetMapping("/auditoria")
    public PageResponse<AdminAuditDto> auditoria(@RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return adminService.auditoria(page, size);
    }

    @GetMapping("/usuarios")
    public PageResponse<AdminUsuarioDto> usuarios(@RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return adminService.usuarios(page, size);
    }

    @PatchMapping("/usuarios/{id}/rol")
    public AdminUsuarioDto cambiarRol(@PathVariable Long id, @Valid @RequestBody ActualizarRolRequest req) {
        return adminService.cambiarRol(currentUser.id(), id, req.rol().name());
    }

    @PatchMapping("/usuarios/{id}/activo")
    public AdminUsuarioDto cambiarActivo(@PathVariable Long id, @Valid @RequestBody ActualizarEstadoRequest req) {
        return adminService.cambiarActivo(currentUser.id(), id, req.activo());
    }

    @GetMapping("/servicios")
    public PageResponse<AdminServicioDto> servicios(@RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return adminService.servicios(page, size);
    }

    @PatchMapping("/servicios/{id}/moderacion")
    public AdminServicioDto moderar(@PathVariable Long id, @RequestBody Map<String, Boolean> body) {
        boolean activo = Boolean.TRUE.equals(body.get("activo"));
        boolean eliminado = Boolean.TRUE.equals(body.get("eliminado"));
        return adminService.moderarServicio(currentUser.id(), id, activo, eliminado);
    }

    @GetMapping("/certificaciones")
    public List<AdminCertificacionDto> certificaciones() { return adminService.certificacionesPendientes(); }

    @PatchMapping("/certificaciones/{id}/estado")
    public AdminCertificacionDto validar(@PathVariable Long id,
            @Valid @RequestBody ActualizarCertificacionEstadoRequest req) {
        return adminService.validarCertificacion(currentUser.id(), id, req.estado());
    }

    @GetMapping("/categorias")
    public List<CategoriaDto> categorias() { return adminService.categorias(); }

    @PostMapping("/categorias")
    @ResponseStatus(HttpStatus.CREATED)
    public CategoriaDto crearCategoria(@Valid @RequestBody CrearCategoriaRequest req) {
        return adminService.crearCategoria(currentUser.id(), req);
    }

    @PutMapping("/categorias/{id}")
    public CategoriaDto actualizarCategoria(@PathVariable Long id, @Valid @RequestBody CrearCategoriaRequest req) {
        return adminService.actualizarCategoria(currentUser.id(), id, req);
    }

    @DeleteMapping("/categorias/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminarCategoria(@PathVariable Long id) {
        adminService.eliminarCategoria(currentUser.id(), id);
    }
}
