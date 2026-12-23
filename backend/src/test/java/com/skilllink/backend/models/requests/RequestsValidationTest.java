package com.skilllink.backend.models.requests;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.Test;

class RequestsValidationTest {

    private final Validator validator = Validation.buildDefaultValidatorFactory().getValidator();

    @Test
    void loginRechazaPasswordMayorAlLimiteDeBcrypt() {
        LoginRequest request = new LoginRequest("user@test.cl", "a".repeat(73));

        assertFalse(validator.validate(request).isEmpty());
    }

    @Test
    void crearPerfilValidaCertificacionesAnidadas() {
        CertificacionRequest futura = new CertificacionRequest(
                "Certificado", "Institución", LocalDate.now().plusDays(1), null);
        CrearPerfilRequest request = new CrearPerfilRequest(
                "usuario-valido", null, 1, null, List.of(1L), List.of(futura));

        Set<ConstraintViolation<CrearPerfilRequest>> errores = validator.validate(request);

        assertTrue(errores.stream()
                .anyMatch(e -> e.getPropertyPath().toString().contains("certificaciones")));
    }

    @Test
    void crearPerfilRechazaComunasInvalidasEnLaLista() {
        CrearPerfilRequest request = new CrearPerfilRequest(
                "usuario-valido", null, 1, null, java.util.Arrays.asList(1L, null, -2L), null);

        Set<ConstraintViolation<CrearPerfilRequest>> errores = validator.validate(request);

        assertTrue(errores.stream()
                .anyMatch(e -> e.getPropertyPath().toString().contains("comunasIds")));
    }

    @Test
    void servicioRechazaImagenConEsquemaPeligroso() {
        CrearServicioRequest malicioso = new CrearServicioRequest(
                1L, "Título", "Descripción", BigDecimal.ZERO, BigDecimal.TEN,
                "javascript:alert(1)");
        CrearServicioRequest valido = new CrearServicioRequest(
                1L, "Título", "Descripción", BigDecimal.ZERO, BigDecimal.TEN,
                "https://cdn.example.com/imagen.png");

        assertFalse(validator.validate(malicioso).isEmpty());
        assertTrue(validator.validate(valido).isEmpty());
    }

    @Test
    void certificacionRechazaUrlVerificacionNoHttp() {
        CertificacionRequest request = new CertificacionRequest(
                "Certificado", "Institución", LocalDate.now(), "data:text/html,<script>");

        assertFalse(validator.validate(request).isEmpty());
    }

    @Test
    void categoriaValidaSlugYRechazaFormatoInvalido() {
        CrearCategoriaRequest valido = new CrearCategoriaRequest(
                "Marketing Digital", "marketing-digital", null);
        CrearCategoriaRequest invalido = new CrearCategoriaRequest(
                "Mala", "--mala--", null);

        assertTrue(validator.validate(valido).isEmpty());
        assertFalse(validator.validate(invalido).isEmpty());
    }

    @Test
    void moderarServicioExigeAmbosBooleanos() {
        ModerarServicioRequest request = new ModerarServicioRequest(true, null);

        assertFalse(validator.validate(request).isEmpty());
    }

    @Test
    void certificacionEstadoExigeValor() {
        ActualizarCertificacionEstadoRequest request = new ActualizarCertificacionEstadoRequest(null);

        assertFalse(validator.validate(request).isEmpty());
    }
}
