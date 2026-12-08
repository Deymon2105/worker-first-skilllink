package com.skilllink.backend.services.impl;

import com.skilllink.backend.models.dto.CategoriaDto;
import com.skilllink.backend.models.dto.ComunaDto;
import com.skilllink.backend.models.dto.RegionDto;
import com.skilllink.backend.repositories.CategoriaRepository;
import com.skilllink.backend.repositories.ComunaRepository;
import com.skilllink.backend.repositories.RegionRepository;
import com.skilllink.backend.services.CatalogoService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class CatalogoServiceImpl implements CatalogoService {

    private final CategoriaRepository categoriaRepository;
    private final RegionRepository regionRepository;
    private final ComunaRepository comunaRepository;

    @Override
    @Transactional(readOnly = true)
    public List<CategoriaDto> categorias() {
        return categoriaRepository.findAllByActivoTrueOrderByNombreAsc().stream()
                .map(Mappers::categoria)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<RegionDto> regiones() {
        return regionRepository.findAllByOrderByNombreAsc().stream()
                .map(r -> new RegionDto(r.getId(), r.getNombre()))
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ComunaDto> comunas(Long regionId) {
        List<ComunaDto> comunas = (regionId == null
                ? comunaRepository.findAllByOrderByNombreAsc()
                : comunaRepository.findByRegionIdOrderByNombreAsc(regionId))
                .stream()
                .map(Mappers::comuna)
                .toList();
        return comunas;
    }
}
