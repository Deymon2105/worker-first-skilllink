package com.skilllink.backend.controller;

import com.skilllink.backend.models.dto.ComunaDto;
import com.skilllink.backend.models.dto.RegionDto;
import com.skilllink.backend.services.CatalogoService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/ubicaciones")
@RequiredArgsConstructor
public class UbicacionController {

    private final CatalogoService catalogoService;

    @GetMapping("/regiones")
    public List<RegionDto> regiones() {
        return catalogoService.regiones();
    }

    @GetMapping("/comunas")
    public List<ComunaDto> comunas(@RequestParam(required = false) Long region) {
        return catalogoService.comunas(region);
    }
}
