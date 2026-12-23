package com.skilllink.backend.auth;

import com.skilllink.backend.exceptions.TooManyRequestsException;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Component;

/**
 * Rate limit genérico en memoria por clave (IP, usuario, etc.).
 * No sustituye un límite distribuido a nivel de infraestructura.
 */
@Component
public class RequestRateLimiter {

    private final Map<String, Ventana> ventanas = new ConcurrentHashMap<>();

    public synchronized void verificar(
            String clave, int maxIntentos, Duration duracion, String mensaje) {
        Instant ahora = Instant.now();
        limpiarVencidas(ahora);

        Ventana actual = ventanas.get(clave);
        if (actual == null || !actual.expiracion().isAfter(ahora)) {
            ventanas.put(clave, new Ventana(ahora.plus(duracion), 1));
            return;
        }

        int conteo = actual.conteo() + 1;
        ventanas.put(clave, new Ventana(actual.expiracion(), conteo));
        if (conteo > maxIntentos) {
            throw new TooManyRequestsException(mensaje);
        }
    }

    private void limpiarVencidas(Instant ahora) {
        ventanas.entrySet().removeIf(e -> !e.getValue().expiracion().isAfter(ahora));
    }

    private record Ventana(Instant expiracion, int conteo) {
    }
}
