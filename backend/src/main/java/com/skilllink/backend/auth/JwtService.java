package com.skilllink.backend.auth;

import com.skilllink.backend.config.JwtProperties;
import com.skilllink.backend.models.entities.Persona;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Date;
import javax.crypto.SecretKey;
import org.springframework.stereotype.Service;

@Service
public class JwtService {

    private final SecretKey key;
    private final JwtProperties props;

    public JwtService(JwtProperties props) {
        byte[] secret = props.secret() == null
                ? new byte[0]
                : props.secret().getBytes(StandardCharsets.UTF_8);
        if (secret.length < 32) {
            throw new IllegalStateException("JWT_SECRET debe tener al menos 32 bytes");
        }
        this.props = props;
        this.key = Keys.hmacShaKeyFor(secret);
    }

    public String generarAccessToken(Persona persona) {
        Instant now = Instant.now();
        Instant expira = now.plus(props.accessTokenMinutes(), ChronoUnit.MINUTES);
        return Jwts.builder()
                .subject(String.valueOf(persona.getId()))
                .claim("email", persona.getEmail())
                .claim("rol", persona.getRol().name())
                .issuer(props.issuer())
                .issuedAt(Date.from(now))
                .expiration(Date.from(expira))
                .signWith(key)
                .compact();
    }

    /**
     * @throws io.jsonwebtoken.JwtException si el token es inv\u00e1lido, expirado o de otro emisor
     */
    public Claims parseAccessToken(String token) {
        return Jwts.parser()
                .verifyWith(key)
                .requireIssuer(props.issuer())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    public long accessTokenSegundos() {
        return props.accessTokenMinutes() * 60;
    }

    public long refreshTokenDias() {
        return props.refreshTokenDays();
    }
}
