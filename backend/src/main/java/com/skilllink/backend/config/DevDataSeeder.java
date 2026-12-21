package com.skilllink.backend.config;

import com.skilllink.backend.models.entities.Categoria;
import com.skilllink.backend.models.entities.Certificacion;
import com.skilllink.backend.models.entities.Comuna;
import com.skilllink.backend.models.entities.Perfil;
import com.skilllink.backend.models.entities.Persona;
import com.skilllink.backend.models.entities.Rol;
import com.skilllink.backend.models.entities.Servicio;
import com.skilllink.backend.repositories.CategoriaRepository;
import com.skilllink.backend.repositories.ComunaRepository;
import com.skilllink.backend.repositories.PerfilRepository;
import com.skilllink.backend.repositories.PersonaRepository;
import com.skilllink.backend.repositories.ServicioRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.core.annotation.Order;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Datos demo SOLO para desarrollo. No corre con el perfil "prod".
 * El cat\u00e1logo (categor\u00edas/comunas) viene de Flyway; esto solo crea cuentas y servicios.
 */
@Component
@Order(2)
@Profile("!prod")
@RequiredArgsConstructor
public class DevDataSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DevDataSeeder.class);
    private static final String PASSWORD = "Password123";

    private final PersonaRepository personaRepository;
    private final PerfilRepository perfilRepository;
    private final CategoriaRepository categoriaRepository;
    private final ComunaRepository comunaRepository;
    private final ServicioRepository servicioRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        // AdminBootstrap (@Profile("!prod")) crea/asegura la cuenta admin antes que este runner.
        // Si ya hay datos (incluido el admin), no sembramos nada.
        if (personaRepository.count() > 1) {
            return;
        }
        sembrarDemo();
    }

    private void sembrarDemo() {
        log.info("Sembrando datos demo de desarrollo (contrase\u00f1a demo: {})", PASSWORD);

        Map<String, Comuna> comunas = comunaRepository.findAll().stream()
                .collect(Collectors.toMap(Comuna::getNombre, Function.identity()));
        Map<String, Categoria> categorias = categoriaRepository.findAll().stream()
                .collect(Collectors.toMap(Categoria::getSlug, Function.identity()));

        Perfil carlos = crearTrabajador(
                "Carlos", "Mendoza", "carlos@skilllink.cl", "carlos-mendoza",
                "Desarrollador full stack con 8 a\u00f1os de experiencia en banca y retail.",
                8, "Ingeniero en Inform\u00e1tica. Especialista en Spring Boot y Angular.",
                List.of("Providencia", "Las Condes", "\u00d1u\u00f1oa"), comunas);

        crearServicio(carlos, categorias.get("programacion"), "Desarrollo web full stack",
                "Aplicaciones web con Spring Boot y Angular, desde el dise\u00f1o de la base de datos hasta el despliegue.",
                "350000", "1500000");

        crearServicio(carlos, categorias.get("marketing-digital"), "Automatizaci\u00f3n de marketing",
                "Integraci\u00f3n de CRM, email marketing y paneles de m\u00e9tricas para tu negocio.",
                "120000", "600000");

        Perfil maria = crearTrabajador(
                "Mar\u00eda", "Soto", "maria@skilllink.cl", "maria-soto",
                "Dise\u00f1adora gr\u00e1fica y fot\u00f3grafa de producto. Trabajo marcas independientes.",
                5, "Dise\u00f1o estrat\u00e9gico, identidad visual y fotograf\u00eda de cat\u00e1logo.",
                List.of("Santiago", "Recoleta", "Independencia"), comunas);

        crearServicio(maria, categorias.get("diseno-grafico"), "Identidad visual para tu marca",
                "Logo, paleta, tipograf\u00edas y manual de marca en formato editable.",
                "180000", "450000");

        crearServicio(maria, categorias.get("fotografia"), "Fotograf\u00eda de producto",
                "Sesi\u00f3n de estudio con fondo controlado y entrega de im\u00e1genes retocadas.",
                "90000", "300000");

        Perfil pedro = crearTrabajador(
                "Pedro", "Ram\u00edrez", "pedro@skilllink.cl", "pedro-ramirez",
                "Maestro gasfiter y electricista con 12 a\u00f1os de experiencia en instalaciones domiciliarias.",
                12, "Instalaciones de agua, calefones, tableros el\u00e9ctricos y mantenimiento.",
                List.of("Maip\u00fa", "Pudahuel", "Estaci\u00f3n Central"), comunas);

        crearServicio(pedro, categorias.get("gasfiteria"), "Instalaci\u00f3n y reparaci\u00f3n de gasfiter\u00eda",
                "Reparaci\u00f3n de fugas, cambio de grifer\u00eda e instalaci\u00f3n de calefones.",
                "30000", "250000");

        crearServicio(pedro, categorias.get("electricidad"), "Mantenimiento el\u00e9ctrico domiciliario",
                "Revisi\u00f3n de tableros, instalaci\u00f3n de enchufes y certificaci\u00f3n b\u00e1sica (TE1).",
                "40000", "350000");

        crearPersona("Ana", "Torres", "ana@skilllink.cl");

        log.info("Datos demo listos: 3 trabajadores, 6 servicios y 1 cliente.");
    }

    private Persona crearPersona(String nombres, String apellido, String email) {
        Persona persona = new Persona();
        persona.setNombres(nombres);
        persona.setApellidoPaterno(apellido);
        persona.setEmail(email);
        persona.setPasswordHash(passwordEncoder.encode(PASSWORD));
        persona.setRol(Rol.USER);
        persona.setActivo(true);
        return personaRepository.save(persona);
    }

    private Perfil crearTrabajador(
            String nombres,
            String apellido,
            String email,
            String username,
            String descripcion,
            int experiencia,
            String resumenCv,
            List<String> nombresComunas,
            Map<String, Comuna> comunas) {

        Persona persona = crearPersona(nombres, apellido, email);

        Perfil perfil = new Perfil();
        perfil.setPersona(persona);
        perfil.setUsername(username);
        perfil.setDescripcion(descripcion);
        perfil.setExperienciaAnios(experiencia);
        perfil.setResumenCv(resumenCv);
        nombresComunas.stream()
                .map(comunas::get)
                .filter(java.util.Objects::nonNull)
                .forEach(perfil.getComunas()::add);

        Certificacion certificacion = new Certificacion();
        certificacion.setPerfil(perfil);
        certificacion.setNombre("Certificaci\u00f3n profesional");
        certificacion.setEntidadEmisora("Duoc UC");
        certificacion.setFechaEmision(LocalDate.now().minusYears(1));
        perfil.getCertificaciones().add(certificacion);

        return perfilRepository.save(perfil);
    }

    private void crearServicio(
            Perfil perfil,
            Categoria categoria,
            String titulo,
            String descripcion,
            String precioMin,
            String precioMax) {

        if (categoria == null) {
            return;
        }
        Servicio servicio = new Servicio();
        servicio.setPerfil(perfil);
        servicio.setCategoria(categoria);
        servicio.setTitulo(titulo);
        servicio.setDescripcion(descripcion);
        servicio.setPrecioMin(new BigDecimal(precioMin));
        servicio.setPrecioMax(new BigDecimal(precioMax));
        servicio.setMoneda("CLP");
        servicio.setActivo(true);
        servicioRepository.save(servicio);
    }
}
