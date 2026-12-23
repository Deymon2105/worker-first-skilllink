# CONTEXT — SkillLink

> Documento de contexto y decisiones del proyecto. Es la referencia para implementar backend, frontend y base de datos. Si hay conflicto entre este documento y el código, primero se corrige el documento y luego el código.

---

## 1. Qué es

**SkillLink** conecta a profesionales independientes y emprendedores con clientes que requieren servicios específicos en Chile.

Contexto de mercado: altas tasas de desocupación e informalidad, dificultad de los trabajadores independientes para comercializar sus habilidades y falta de un directorio que organice y muestre competencias por comuna.

A diferencia de un portal de empleo tradicional, SkillLink prioriza la **oferta del trabajador**: un perfil con descripción, CV resumido, certificaciones declaradas, cobertura geográfica por comunas y servicios con tarifas estimadas. Los clientes buscan, filtran por categoría y ubicación, y solicitan contacto.

> La "reputación" (reseñas/calificaciones) se menciona como visión del producto, pero **no forma parte de la web** (ver §4).

## 2. Objetivo de esta etapa

Los estilos y la estructura del prototipo estático original ya fueron integrados en la app Angular: `frontend/src/styles.scss` y los componentes de `features/`. El prototipo se eliminó del working tree y queda como referencia en el historial de Git.

- **Backend:** Spring Boot + PostgreSQL (datos reales, autenticación, persistencia).
- **Frontend:** Angular (consumo de API, sin mocks).
- **Repositorio:** monorepo único (se eliminó el repositorio anidado de `frontend/`).

## 3. Roles e identidad

La **identidad es neutra** y las capacidades se activan por separado. Una persona no "nace" cliente ni trabajador: al registrarse solo obtiene una cuenta. Ser trabajador es un **estado** (tener un perfil profesional), no un rol de autorización.

| Sujeto | Capacidades | Restricciones |
| :-- | :-- | :-- |
| Visitante (no autenticado) | Ver landing, catálogo, buscar/filtrar, ver perfiles públicos resumidos | Sin datos de contacto, sin publicar, sin solicitar |
| Usuario (autenticado) | Todo lo del visitante + solicitar contacto + ver sus solicitudes enviadas | No puede publicar servicios si no creó su perfil |
| Trabajador (usuario con perfil) | Crear/editar/pausar sus servicios, gestionar perfil, cobertura y certificaciones, aceptar/rechazar solicitudes | Solo sobre sus propios recursos; no altera catálogos maestros |
| Admin (MVP) | Gestión de usuarios, moderación de servicios, validación de certificaciones, CRUD de catálogos, dashboard/métricas | Acceso bajo rol `ADMIN`; acciones destructivas auditadas |

Reglas:

- Cualquier usuario autenticado puede **solicitar contacto** (capacidad de cliente), tenga o no perfil de trabajador.
- Una persona puede ser trabajador y cliente **a la vez**: el perfil no lo impide.
- El acceso a un recurso propio se valida por **dueño** (`perfil.persona_id == identidad del JWT`), no por rol.

## 4. Alcance del proyecto

**Incluye:**

- Registro e inicio de sesión con **email + contraseña** (JWT).
- Catálogo de categorías y servicios: listado, filtro por categoría y comuna, y detalle.
- Perfil público de trabajador (con certificaciones y cobertura).
- Creación/edición/pausa/eliminación de **servicios propios** (CRUD, solo el dueño).
- Edición del **propio perfil** (incluye elegir `username`, comunas de cobertura, certificaciones).
- **Solicitud de contacto**: el usuario solicita; el trabajador acepta o rechaza; el contacto (email/teléfono) se revela **solo al aceptar**.

**No incluye (explícito):**

- Pagos, pasarela, contratación formal.
- Mensajería/chat.
- Reseñas y calificaciones.
- Membresía Premium real (se podrá agregar después como entidad propia).
- Notificaciones (email/push).
- **Subida de imágenes** (los servicios admiten `imagen_url`, pero no habrá upload por el momento; se usa placeholder).

**Incluye (admin) :** panel `/panel/admin/*` (solo `ADMIN`) para gestión de usuarios (activar/desactivar, cambio de rol), moderación de servicios, validación de certificaciones, CRUD de catálogos y métricas básicas. Acciones destructivas con audit log.

## 5. Stack y decisiones

| Área | Decisión | Motivo |
|---|---|---|
| Backend | Spring Boot 4.2 / Java 25, **solo `webmvc`** | JPA es bloqueante; se eliminó `webflux` y `restclient` del `pom.xml` |
| Persistencia | Spring Data JPA + Hibernate, `ddl-auto=validate` | El esquema lo define Flyway, no Hibernate |
| Migraciones | PostgreSQL en Docker + **Flyway** (`db/migration`) | Versionado reproducible del esquema y datos maestros |
| Seguridad | Spring Security + **JWT propio (HS256)** + BCrypt | Autocontenido; sin dependencia de proveedores cloud |
| Tokens | **Access en memoria** (15 min) + **refresh en cookie `HttpOnly; Secure; SameSite=Strict`** (7 días), rotativo | Evita `localStorage` (robo por XSS); refresh no legible por JS |
| Frontend | Angular 22 **CSR (sin SSR)** | Menos complejidad; el SEO no es prioridad |
| Dev requests | Proxy de Angular (`/api` → `:8080`) | Mismo origen en dev; evita fricción con cookies/CORS |
| Repo | Monorepo único (git en la raíz) | Sin repos anidados; commits coherentes |

## 6. Modelo de datos

**Fuente de verdad:** las migraciones en `backend/src/main/resources/db/migration/`.
Los diagramas (`docs/modelo-*.png`) y `docs/bd-ejemplo.sql` son **referencia** y deben mantenerse alineados con las migraciones.

Entidades principales:

- `personas` — cuenta: nombres, apellidos, `email` único, `password_hash`, `telefono`, `rol` (`USER`/`ADMIN`), `activo`.
- `perfiles` — perfil profesional, 1:1 con persona (`persona_id` único): `username` único, `descripcion`, `experiencia_anios`, `resumen_cv`.
- `perfiles_comunas` — cobertura geográfica (N:M perfil ↔ comuna).
- `regiones` / `comunas` — geografía **Región → Comuna**.
- `categorias` — catálogo maestro; `slug` identifica el icono en el frontend.
- `servicios` — oferta del trabajador: `perfil_id` (dueño), `categoria_id`, `titulo`, `descripcion`, `precio_min`/`precio_max`, `moneda`, `imagen_url?`, `activo`.
- `certificaciones` — por perfil: nombre, entidad emisora, fecha, `url_verificacion?`.
- `solicitudes_contacto` — `servicio_id`, `solicitante_id`, `mensaje`, `estado` (`PENDIENTE`/`ACEPTADA`/`RECHAZADA`).
- `refresh_tokens` — `persona_id`, `token_hash`, `expires_at`, `revoked`.

Reglas de modelado:

- El **precio vive en `servicios`**, con rango (`precio_min ≤ precio_max`, ambos `≥ 0`).
- No hay entidades `clientes`, `trabajadores` ni `membresias` (se eliminaron): el cliente es un usuario que solicita; el trabajador es una persona con `perfil`.
- Geografía sin capa "ciudad": `comuna.region_id` directo.

## 7. API (v1)

Base: `/api/v1`. Errores con `ProblemDetail` (RFC 7807).

**Auth**

- `POST /auth/register` — registra persona (nombres, apellidos, email, password).
- `POST /auth/login` — email + password → access token (body) + set-cookie refresh.
- `POST /auth/refresh` — usa cookie de refresh, rota el token y devuelve nuevo access.
- `POST /auth/logout` — revoca refresh y borra cookie.
- `GET /auth/me` — identidad actual (incluye si tiene perfil).

**Catálogo (público)**

- `GET /categorias`
- `GET /servicios?categoria=&comuna=&q=&page=&size=` — paginado, solo activos.
- `GET /servicios/{id}` — detalle (sin datos de contacto).
- `GET /perfiles/{username}` — perfil público resumido.
- `GET /ubicaciones/regiones`
- `GET /ubicaciones/comunas?region=`

**Recursos autenticados**

- `POST /perfiles` — crea el perfil del usuario (paso "quiero ofrecer servicios").
- `GET /perfiles/me` — perfil propio para edición.
- `PUT /perfiles/me` — edita perfil, username, cobertura y certificaciones.
- `GET /servicios/mios` — servicios no eliminados del usuario (incluye pausados).
- `POST /servicios` — crea servicio (requiere perfil).
- `PUT /servicios/{id}` — edita (solo dueño).
- `DELETE /servicios/{id}` — baja lógica definitiva (`activo=false`, `eliminado=true`), solo dueño; oculta el servicio y preserva el historial de solicitudes.
- `POST /servicios/{id}/solicitudes` — crea solicitud de contacto.
- `GET /solicitudes/recibidas` — solicitudes sobre mis servicios (trabajador).
- `GET /solicitudes/enviadas` — mis solicitudes (usuario).
- `PATCH /solicitudes/{id}` — aceptar/rechazar (solo dueño del servicio). Al aceptar, se exponen datos de contacto.

Notas de implementación:

- `GET /servicios/{id}` responde 404 si el servicio está pausado o eliminado.
- `categoria` en el catálogo acepta `slug` (`programacion`) o `id` numérico.
- El filtro se arma con `Specification` (dinámico), no con JPQL con parámetros null.

## 8. Arquitectura

### Backend

Paquete base `com.skilllink.backend`.

```
config/         # SecurityConfig, CorsConfig, JwtConfig, beans
auth/           # registro, login, refresh, filtro JWT, servicio de tokens
controller/     # @RestController, @RequestMapping("/api/v1/...")
services/       # interfaces
services/impl/  # @Service, @Transactional
repositories/   # JpaRepository
models/
  entities/     # entidades JPA
  requests/     # DTOs de entrada (Agregar*/Actualizar*)
  dto/          # DTOs de salida
exceptions/     # @RestControllerAdvice + ProblemDetail
```

**Regla de Oro:** nunca exponer entidades JPA en controladores ni en la API. Los controladores reciben `requests/` y devuelven `dto/`; la conversión ocurre en el servicio.

### Frontend

Angular 22 standalone, **zoneless**, CSR puro (sin SSR). Estado con **Signals**; sin Angular Material.

```
src/app/
  app.config.ts      # router, HttpClient, interceptor, refresh inicial
  app.routes.ts      # rutas lazy + guards
  app.ts             # shell: header + router-outlet + footer + toasts
  core/
    models.ts        # contratos de la API (espejo de los DTOs)
    problem.ts       # mensaje de error desde ProblemDetail + validación de rutas internas
    toast.service.ts
    auth/            # AuthService, authInterceptor, guards (auth/trabajador/invitado)
    services/        # catalogo, servicio, perfil, solicitud
  shared/            # header, footer, toast, servicio-card, icono-categoria, precio-rango.pipe
  features/
    home/
    categorias/
    catalogo/        # catálogo + detalle de servicio
    perfil-publico/
    auth/            # login + registro
    panel/           # layout con tabs, mis servicios, form servicio, solicitudes, mi perfil
    no-encontrado/
```

- Router con lazy loading por feature y `title` por ruta.
- `HttpClient` con `withFetch()` y `withInterceptors([authInterceptor])`.
- Interceptor: adjunta el access token y, ante `401`, hace **un** refresh (single-flight) y reintenta la petición original.
- `provideAppInitializer`: al cargar la SPA intenta `/auth/refresh` para restaurar la sesión desde la cookie; si no hay cookie, arranca anónima.
- Login/registro redirigen a `retorno` solo si es una ruta interna (`rutaInterna`), evitando open redirects.
- Los datos **siempre** vienen de la API; no hay mocks en el frontend.
- `ServicioResumenDto` incluye `activo` para que "Mis servicios" muestre publicado/pausado sin pedir el detalle.
- Iconos de categoría: `@switch (slug)` con SVG inline en `shared/icono-categoria.ts` (nunca `innerHTML` con datos de la DB).

## 9. Seguridad y privacidad

- Contraseñas con **BCrypt**. Nunca loguear credenciales ni tokens.
- **Access token en memoria**; **refresh token en cookie `HttpOnly; Secure; SameSite=Strict`**, hasheado (SHA-256) en `refresh_tokens`. Rotación: al refrescar se revoca el anterior; reutilización de uno revocado invalida la cadena.
- Autorización por **dueño** en `PUT`/`DELETE`/`PATCH`. Rutas `/api/v1/admin/**` exigen rol `ADMIN`. Nota: el rol viaja en el JWT (15 min); un cambio de rol se refleja al refrescar el token.
- **Gate de contacto:** email/teléfono solo se devuelven cuando existe una solicitud `ACEPTADA` entre solicitante y trabajador. Nunca en endpoints públicos.
- Validación con Bean Validation; errores con `ProblemDetail`.
- Secretos en `.env` (`JWT_SECRET`, credenciales DB). No commitear `.env`.
- CORS restringido al origen del frontend (`CORS_ORIGINS`).
- Minimización de datos: no se pide fecha de nacimiento por el momento.
- Iconos por `slug` mapeados en el frontend; no inyectar HTML/SVG de la DB.

## 10. Convenciones

- **Java:** paquetes en minúscula; clases `PascalCase`; métodos/campos `camelCase`; DTOs de entrada `Agregar*`/`Actualizar*`, de salida `*Dto`.
- **SQL:** tablas y columnas en `snake_case`, plural para tablas.
- **API:** rutas en plural, sustantivos; errores `ProblemDetail`; paginación `page`/`size`.
- **Commits:** `feat:`, `fix:`, `chore:`, `docs:`, `test:`, `refactor:`.
- **Fechas:** `LocalDate`/`LocalDateTime`; precios con `BigDecimal` y `NUMERIC(10,2)`.
- **Lombok:** `@Getter`/`@Setter`; evitar `@Data`/`@ToString` en entidades con relaciones; `FetchType.LAZY`.

## 11. Roadmap

0. **Bootstrap:** monorepo, Docker/Postgres, Flyway, `pom.xml` limpio, SSR desactivado. ✅
1. **Backend:** entidades, repos, DTOs, auth (registro/login/refresh), catálogo, servicios, solicitudes. ✅
2. **Frontend shell y auth:** shell, login/registro, catálogo y detalle. ✅
3. **CRUD + perfil:** publicar/editar servicio, perfil propio, solicitudes + panel. ✅
4. **Hardening:** validaciones, manejo de errores, tests (servicios + integración), README de arranque.

## 12. Estado del frontend (Fase 3)

Verificado con Firefox headless (WebDriver) contra el backend real:

- Home (6 servicios, 12 categorías), catálogo con filtros y paginación, detalle, 404.
- Registro → guard redirige a crear perfil → crear perfil → publicar servicio → editar (prefill correcto) → pausar/reactivar → logout.
- Solicitud de contacto: el contacto está oculto antes de aceptar, visible para ambas partes después de aceptar.
- `localStorage` vacío: la sesión vive en memoria + cookie `HttpOnly`.

Pendiente / deuda conocida:

- Tests unitarios de componentes y servicios; no hay suite aún.
- La subida de imágenes no existe: solo `imagen_url` externa.
- `confirm()` nativo para dar de baja un servicio (aceptable de primeras por el momento, reemplazable por un diálogo propio).
- Sin CSP explícita; recomendable al endurecer XSS.
- La cookie de refresh depende de `cookie-secure`; en producción debe ser `true` y HTTPS.

