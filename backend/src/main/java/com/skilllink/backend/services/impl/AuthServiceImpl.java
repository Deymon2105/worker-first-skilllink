package com.skilllink.backend.services.impl;

import com.skilllink.backend.auth.ClientIpResolver;
import com.skilllink.backend.auth.JwtService;
import com.skilllink.backend.auth.LoginRateLimiter;
import com.skilllink.backend.auth.RefreshTokenService;
import com.skilllink.backend.auth.RequestRateLimiter;
import com.skilllink.backend.exceptions.ConflictoException;
import com.skilllink.backend.exceptions.CredencialesInvalidasException;
import com.skilllink.backend.exceptions.RecursoNoEncontradoException;
import com.skilllink.backend.exceptions.TooManyRequestsException;
import com.skilllink.backend.models.dto.AuthResponse;
import com.skilllink.backend.models.dto.AuthResult;
import com.skilllink.backend.models.dto.UsuarioDto;
import com.skilllink.backend.models.entities.Perfil;
import com.skilllink.backend.models.entities.Persona;
import com.skilllink.backend.models.entities.Rol;
import com.skilllink.backend.models.requests.LoginRequest;
import com.skilllink.backend.models.requests.RegistroRequest;
import com.skilllink.backend.repositories.PerfilRepository;
import com.skilllink.backend.repositories.PersonaRepository;
import com.skilllink.backend.services.AuthService;
import java.time.Duration;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private static final int MAX_REGISTROS_POR_IP = 5;
    private static final Duration VENTANA_REGISTRO = Duration.ofHours(1);

    private final PersonaRepository personaRepository;
    private final PerfilRepository perfilRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final RefreshTokenService refreshTokenService;
    private final LoginRateLimiter loginRateLimiter;
    private final RequestRateLimiter requestRateLimiter;
    private final ClientIpResolver clientIpResolver;

    @Override
    @Transactional
    public AuthResult registrar(RegistroRequest request) {
        String ip = clientIpResolver.actual();
        requestRateLimiter.verificar(
                "registro:" + ip, MAX_REGISTROS_POR_IP, VENTANA_REGISTRO,
                "Demasiados registros desde esta red. Probá más tarde.");

        String email = request.email().trim().toLowerCase();
        if (personaRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictoException("Ya existe una cuenta con ese email");
        }

        Persona persona = new Persona();
        persona.setNombres(request.nombres().trim());
        persona.setApellidoPaterno(request.apellidoPaterno().trim());
        persona.setApellidoMaterno(trimToNull(request.apellidoMaterno()));
        persona.setEmail(email);
        persona.setPasswordHash(passwordEncoder.encode(request.password()));
        persona.setTelefono(trimToNull(request.telefono()));
        persona.setRol(Rol.USER);
        persona.setActivo(true);
        personaRepository.save(persona);

        return nuevoAcceso(persona);
    }

    @Override
    @Transactional
    public AuthResult login(LoginRequest request) {
        String email = request.email().trim().toLowerCase();
        String ip = clientIpResolver.actual();
        try {
            loginRateLimiter.verificar(email, ip);
        } catch (LoginRateLimiter.LoginRateLimitException ex) {
            throw new TooManyRequestsException(ex.getMessage());
        }

        Persona persona = personaRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> {
                    loginRateLimiter.registrarFallo(email);
                    return new CredencialesInvalidasException("Email o contrase\u00f1a incorrectos");
                });

        if (!persona.isActivo() || !passwordEncoder.matches(request.password(), persona.getPasswordHash())) {
            loginRateLimiter.registrarFallo(email);
            throw new CredencialesInvalidasException("Email o contrase\u00f1a incorrectos");
        }

        loginRateLimiter.registrarExito(email);
        return nuevoAcceso(persona);
    }

    @Override
    @Transactional
    public AuthResult refrescar(String refreshTokenEnClaro) {
        if (refreshTokenEnClaro == null || refreshTokenEnClaro.isBlank()) {
            throw new CredencialesInvalidasException("Falta el refresh token");
        }

        RefreshTokenService.Rotacion rotacion = refreshTokenService.rotar(refreshTokenEnClaro);
        Persona persona = rotacion.persona();
        if (!persona.isActivo()) {
            throw new CredencialesInvalidasException("La cuenta est\u00e1 inactiva");
        }

        String accessToken = jwtService.generarAccessToken(persona);
        AuthResponse response = new AuthResponse(
                accessToken, "Bearer", jwtService.accessTokenSegundos(), aUsuario(persona));
        return new AuthResult(response, rotacion.rawToken());
    }

    @Override
    @Transactional
    public void logout(String refreshTokenEnClaro) {
        if (refreshTokenEnClaro != null && !refreshTokenEnClaro.isBlank()) {
            refreshTokenService.revocar(refreshTokenEnClaro);
        }
    }

    @Override
    @Transactional(readOnly = true)
    public UsuarioDto me(Long personaId) {
        Persona persona = personaRepository.findById(personaId)
                .orElseThrow(() -> new RecursoNoEncontradoException("Cuenta no encontrada"));
        return aUsuario(persona);
    }

    private AuthResult nuevoAcceso(Persona persona) {
        String accessToken = jwtService.generarAccessToken(persona);
        String refreshToken = refreshTokenService.emitir(persona);
        AuthResponse response = new AuthResponse(
                accessToken, "Bearer", jwtService.accessTokenSegundos(), aUsuario(persona));
        return new AuthResult(response, refreshToken);
    }

    private UsuarioDto aUsuario(Persona persona) {
        Optional<Perfil> perfil = perfilRepository.findByPersonaId(persona.getId());
        return new UsuarioDto(
                persona.getId(),
                persona.getNombres(),
                persona.getApellidoPaterno(),
                persona.getApellidoMaterno(),
                persona.getEmail(),
                persona.getTelefono(),
                persona.getRol().name(),
                perfil.isPresent(),
                perfil.map(Perfil::getUsername).orElse(null));
    }

    private static String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
