package com.skilllink.backend.models.requests;

import com.skilllink.backend.models.entities.Rol;
import jakarta.validation.constraints.NotNull;

public record ActualizarRolRequest(@NotNull Rol rol) {
}
