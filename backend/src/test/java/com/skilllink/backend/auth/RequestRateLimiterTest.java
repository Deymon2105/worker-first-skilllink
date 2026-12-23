package com.skilllink.backend.auth;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;

import com.skilllink.backend.exceptions.TooManyRequestsException;
import java.time.Duration;
import org.junit.jupiter.api.Test;

class RequestRateLimiterTest {

    @Test
    void permiteHastaElMaximoYLuegoLanza429() {
        RequestRateLimiter limiter = new RequestRateLimiter();
        Duration ventana = Duration.ofMinutes(1);
        String clave = "registro:10.0.0.1";

        for (int i = 0; i < 3; i++) {
            assertDoesNotThrow(() -> limiter.verificar(clave, 3, ventana, "Demasiadas solicitudes"));
        }

        assertThrows(TooManyRequestsException.class,
                () -> limiter.verificar(clave, 3, ventana, "Demasiadas solicitudes"));
    }

    @Test
    void clavesDistintasNoSeAfectan() {
        RequestRateLimiter limiter = new RequestRateLimiter();
        Duration ventana = Duration.ofMinutes(1);

        limiter.verificar("registro:10.0.0.1", 1, ventana, "Demasiadas solicitudes");

        assertDoesNotThrow(() -> limiter.verificar("registro:10.0.0.2", 1, ventana, "Demasiadas solicitudes"));
    }
}
