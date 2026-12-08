package com.skilllink.backend.controller;

import com.skilllink.backend.models.dto.CategoriaDto;
import com.skilllink.backend.services.CatalogoService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/categorias")
@RequiredArgsConstructor
public class CategoriaController {

    private final CatalogoService catalogoService;

    @GetMapping
    public List<CategoriaDto> listar() {
        return catalogoService.categorias();
    }
}
