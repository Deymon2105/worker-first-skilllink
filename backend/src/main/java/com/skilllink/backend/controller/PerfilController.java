package com.skilllink.backend.controller;

import com.skilllink.backend.auth.CurrentUser;
import com.skilllink.backend.models.dto.PerfilPaginaDto;
import com.skilllink.backend.models.dto.PerfilPublicoDto;
import com.skilllink.backend.models.requests.ActualizarPerfilRequest;
import com.skilllink.backend.models.requests.CrearPerfilRequest;
import com.skilllink.backend.services.PerfilService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/perfiles")
@RequiredArgsConstructor
public class PerfilController {

    private final PerfilService perfilService;
    private final CurrentUser currentUser;

    @GetMapping("/{username}")
    public PerfilPaginaDto publico(@PathVariable String username) {
        return perfilService.obtenerPublico(username);
    }

    @GetMapping("/me")
    public PerfilPublicoDto mio() {
        return perfilService.obtenerMio(currentUser.id());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PerfilPublicoDto crear(@Valid @RequestBody CrearPerfilRequest request) {
        return perfilService.crear(currentUser.id(), request);
    }

    @PutMapping("/me")
    public PerfilPublicoDto actualizar(@Valid @RequestBody ActualizarPerfilRequest request) {
        return perfilService.actualizar(currentUser.id(), request);
    }
}
