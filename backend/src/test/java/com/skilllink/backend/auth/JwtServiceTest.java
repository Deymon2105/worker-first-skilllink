package com.skilllink.backend.auth;

import com.skilllink.backend.config.JwtProperties;
import org.junit.jupiter.api.Test;
import org.springframework.mock.env.MockEnvironment;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;

class JwtServiceTest {

    private static final String DEV_SECRET =
            "dev-only-secret-change-me-please-at-least-32-bytes-long-1234567890";
    private static final String PROPIO_SECRET =
            "otro-secreto-propio-de-al-menos-32-bytes-1234567890";

    @Test
    void rechazaElSecretoDevEnProd() {
        MockEnvironment prod = new MockEnvironment();
        prod.setActiveProfiles("prod");

        assertThrows(IllegalStateException.class, () -> new JwtService(propiedades(DEV_SECRET), prod));
    }

    @Test
    void aceptaUnSecretoPropioEnProd() {
        MockEnvironment prod = new MockEnvironment();
        prod.setActiveProfiles("prod");

        assertDoesNotThrow(() -> new JwtService(propiedades(PROPIO_SECRET), prod));
    }

    @Test
    void permiteElSecretoDevFueraDeProd() {
        MockEnvironment dev = new MockEnvironment();
        dev.setActiveProfiles("dev");

        assertDoesNotThrow(() -> new JwtService(propiedades(DEV_SECRET), dev));
    }

    private JwtProperties propiedades(String secret) {
        return new JwtProperties(secret, DEV_SECRET, 15, 7, "skilllink", false);
    }
}
