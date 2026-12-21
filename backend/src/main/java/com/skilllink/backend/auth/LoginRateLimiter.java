package com.skilllink.backend.auth;

import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Component;

/**
 * Rate limit en memoria (sin dependencias). No sustituye a un límite a nivel de
 * infraestructura en despliegue real; frena fuerza bruta en un nodo.
 */
@Component
public class LoginRateLimiter {

    static final int MAX_FALLOS_CUENTA = 5;
    static final Duration BLOQUEO_CUENTA = Duration.ofMinutes(15);
    static final int MAX_INTENTOS_IP_POR_MINUTO = 30;
    private static final Duration VENTANA_IP = Duration.ofMinutes(1);

    private final Map<String, IntentosCuenta> porCuenta = new ConcurrentHashMap<>();
    private final Map<String, VentanaIp> porIp = new ConcurrentHashMap<>();

    public synchronized void verificar(String email, String ip) {
        limpiarVencidos();
        IntentosCuenta cuenta = porCuenta.get(claveEmail(email));
        if (cuenta != null && cuenta.bloqueadoHasta.isAfter(Instant.now())) {
            long segundos = Math.max(1, Duration.between(Instant.now(), cuenta.bloqueadoHasta).toSeconds());
            throw new LoginRateLimitException("Demasiados intentos fallidos. Probá de nuevo en " + segundos + " s.");
        }
        VentanaIp ventana = porIp.computeIfAbsent(ip, k -> new VentanaIp(Instant.now(), 0));
        if (ventana.inicio.plus(VENTANA_IP).isBefore(Instant.now())) {
            ventana.inicio = Instant.now();
            ventana.conteo = 0;
        }
        ventana.conteo++;
        if (ventana.conteo > MAX_INTENTOS_IP_POR_MINUTO) {
            throw new LoginRateLimitException("Demasiados intentos desde esta red. Probá más tarde.");
        }
    }

    public synchronized void registrarFallo(String email) {
        IntentosCuenta cuenta = porCuenta.computeIfAbsent(claveEmail(email), k -> new IntentosCuenta(0, Instant.EPOCH));
        cuenta.fallos++;
        if (cuenta.fallos >= MAX_FALLOS_CUENTA) {
            cuenta.bloqueadoHasta = Instant.now().plus(BLOQUEO_CUENTA);
            cuenta.fallos = 0;
        }
    }

    public synchronized void registrarExito(String email) {
        porCuenta.remove(claveEmail(email));
    }

    private void limpiarVencidos() {
        Instant ahora = Instant.now();
        porCuenta.entrySet().removeIf(e -> e.getValue().bloqueadoHasta.isBefore(ahora) && e.getValue().fallos == 0);
        porIp.entrySet().removeIf(e -> e.getValue().inicio.plus(VENTANA_IP).isBefore(ahora));
    }

    private static String claveEmail(String email) {
        return email == null ? "" : email.trim().toLowerCase();
    }

    private static final class IntentosCuenta {
        int fallos;
        Instant bloqueadoHasta;

        IntentosCuenta(int fallos, Instant bloqueadoHasta) {
            this.fallos = fallos;
            this.bloqueadoHasta = bloqueadoHasta;
        }
    }

    private static final class VentanaIp {
        Instant inicio;
        int conteo;

        VentanaIp(Instant inicio, int conteo) {
            this.inicio = inicio;
            this.conteo = conteo;
        }
    }

    public static class LoginRateLimitException extends RuntimeException {
        public LoginRateLimitException(String message) {
            super(message);
        }
    }
}
