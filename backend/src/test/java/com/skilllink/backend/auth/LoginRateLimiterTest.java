package com.skilllink.backend.auth;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.Test;

class LoginRateLimiterTest {

    @Test
    void bloqueaTrasCincoFallosPorCuenta() {
        LoginRateLimiter limiter = new LoginRateLimiter();
        String email = "user@test.cl";
        String ip = "10.0.0.1";

        for (int i = 0; i < 4; i++) {
            limiter.verificar(email, ip);
            limiter.registrarFallo(email);
        }
        limiter.verificar(email, "10.0.0.2"); // 5to intento aún permitido
        limiter.registrarFallo(email);

        assertThrows(LoginRateLimiter.LoginRateLimitException.class,
                () -> limiter.verificar(email, "10.0.0.3"));
    }

    @Test
    void exitoReiniciaContador() {
        LoginRateLimiter limiter = new LoginRateLimiter();
        String email = "user@test.cl";

        for (int i = 0; i < 4; i++) {
            limiter.verificar(email, "1.1.1.1");
            limiter.registrarFallo(email);
        }
        limiter.verificar(email, "1.1.1.1");
        limiter.registrarExito(email);

        assertDoesNotThrow(() -> limiter.verificar(email, "1.1.1.1"));
    }
}
