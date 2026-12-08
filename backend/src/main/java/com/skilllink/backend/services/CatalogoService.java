package com.skilllink.backend.services;

import com.skilllink.backend.models.dto.CategoriaDto;
import com.skilllink.backend.models.dto.ComunaDto;
import com.skilllink.backend.models.dto.RegionDto;
import java.util.List;

public interface CatalogoService {

    List<CategoriaDto> categorias();

    List<RegionDto> regiones();

    List<ComunaDto> comunas(Long regionId);
}
