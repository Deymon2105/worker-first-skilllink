package com.skilllink.backend.auth;

import com.skilllink.backend.config.JwtProperties;
import com.skilllink.backend.exceptions.CredencialesInvalidasException;
import com.skilllink.backend.models.entities.Persona;
import com.skilllink.backend.models.entities.RefreshToken;
import com.skilllink.backend.repositories.RefreshTokenRepository;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class RefreshTokenService {

    private static final SecureRandom RANDOM = new SecureRandom();

    private final RefreshTokenRepository repository;
    private final JwtProperties props;

    /** Emite un refresh token nuevo y devuelve el valor en claro (solo va en la cookie). */
    @Transactional
    public String emitir(Persona persona) {
        String raw = generarValor();
        RefreshToken token = new RefreshToken();
        token.setPersona(persona);
        token.setTokenHash(hash(raw));
        token.setExpiresAt(LocalDateTime.now().plusDays(props.refreshTokenDays()));
        repository.save(token);
        return raw;
    }

    /**
     * Rota un refresh token: revoca el actual y emite uno nuevo.
     * Si llega un token ya revocado se asume reutilizaci\u00f3n (posible robo)
     * y se revoca toda la cadena de la persona.
     */
    @Transactional
    public Rotacion rotar(String raw) {
        RefreshToken actual = repository.findByTokenHash(hash(raw))
                .orElseThrow(() -> new CredencialesInvalidasException("Refresh token inv\u00e1lido"));

        if (actual.isRevoked()) {
            repository.revocarTodosDePersona(actual.getPersona().getId());
            throw new CredencialesInvalidasException("Refresh token revocado");
        }
        if (actual.getExpiresAt().isBefore(LocalDateTime.now())) {
            actual.setRevoked(true);
            throw new CredencialesInvalidasException("Refresh token expirado");
        }

        actual.setRevoked(true);
        String nuevoRaw = emitir(actual.getPersona());
        return new Rotacion(nuevoRaw, actual.getPersona());
    }

    @Transactional
    public void revocar(String raw) {
        repository.findByTokenHash(hash(raw)).ifPresent(token -> token.setRevoked(true));
    }

    public record Rotacion(String rawToken, Persona persona) {
    }

    private static String generarValor() {
        byte[] bytes = new byte[32];
        RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    public static String hash(String raw) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256")
                    .digest(raw.getBytes(StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder(digest.length * 2);
            for (byte b : digest) {
                sb.append(String.format("%02x", b));
            }
            return sb.toString();
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException("SHA-256 no disponible", ex);
        }
    }
}
