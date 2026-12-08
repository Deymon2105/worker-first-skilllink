package com.skilllink.backend.services;

import com.skilllink.backend.models.dto.AuthResult;
import com.skilllink.backend.models.dto.UsuarioDto;
import com.skilllink.backend.models.requests.LoginRequest;
import com.skilllink.backend.models.requests.RegistroRequest;

public interface AuthService {

    AuthResult registrar(RegistroRequest request);

    AuthResult login(LoginRequest request);

    AuthResult refrescar(String refreshTokenEnClaro);

    void logout(String refreshTokenEnClaro);

    UsuarioDto me(Long personaId);
}
