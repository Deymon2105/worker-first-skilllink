package com.skilllink.backend.controller;

import com.skilllink.backend.auth.CurrentUser;
import com.skilllink.backend.auth.JwtService;
import com.skilllink.backend.config.JwtProperties;
import com.skilllink.backend.controller.admin.AdminController;
import com.skilllink.backend.services.AdminService;
import com.skilllink.backend.services.AuthService;
import com.skilllink.backend.services.PerfilService;
import com.skilllink.backend.services.ServicioService;
import com.skilllink.backend.services.SolicitudService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest({
        ServicioController.class,
        PerfilController.class,
        AuthController.class,
        AdminController.class
})
@AutoConfigureMockMvc(addFilters = false)
class RequestValidationMockMvcTest {

    @Autowired
    private MockMvc mvc;

    @MockitoBean
    private ServicioService servicioService;
    @MockitoBean
    private SolicitudService solicitudService;
    @MockitoBean
    private PerfilService perfilService;
    @MockitoBean
    private AuthService authService;
    @MockitoBean
    private AdminService adminService;
    @MockitoBean
    private CurrentUser currentUser;
    @MockitoBean
    private JwtProperties jwtProperties;
    @MockitoBean
    private JwtService jwtService;

    @Test
    void rechazaImagenUrlConEsquemaJavascript() throws Exception {
        mvc.perform(post("/api/v1/servicios")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "categoriaId": 1,
                                  "titulo": "Servicio",
                                  "descripcion": "Descripción",
                                  "precioMin": 1000,
                                  "precioMax": 2000,
                                  "imagenUrl": "javascript:alert(1)"
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.title").value("Validación fallida"))
                .andExpect(jsonPath("$.errores[0].campo").value("imagenUrl"));
    }

    @Test
    void rechazaCertificacionAnidadaInvalida() throws Exception {
        mvc.perform(post("/api/v1/perfiles")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "username": "usuario-valido",
                                  "comunasIds": [1],
                                  "certificaciones": [
                                    {
                                      "nombre": "",
                                      "entidadEmisora": "Institución",
                                      "fechaEmision": "2024-01-01"
                                    }
                                  ]
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.title").value("Validación fallida"));
    }

    @Test
    void rechazaLoginConPasswordDemasiadoLargo() throws Exception {
        mvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "email": "user@test.cl",
                                  "password": "%s"
                                }
                                """.formatted("a".repeat(73))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.title").value("Validación fallida"))
                .andExpect(jsonPath("$.errores[0].campo").value("password"));
    }

    @Test
    void rechazaModeracionSinEliminado() throws Exception {
        mvc.perform(patch("/api/v1/admin/servicios/1/moderacion")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"activo": true}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.title").value("Validación fallida"));
    }

    @Test
    void rechazaEstadoDeCertificacionInvalido() throws Exception {
        mvc.perform(patch("/api/v1/admin/certificaciones/1/estado")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"estado": "INVALIDO"}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.title").value("Solicitud inválida"));
    }
}
