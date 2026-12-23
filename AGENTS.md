# AGENTS.md — SkillLink

Monorepo sin scripts en la raíz: `backend/` (Spring Boot 4.2, Java 25, `./mvnw`) y `frontend/` (Angular 22, npm). No hay CI, Dockerfile ni workflow: `docker-compose.yml` levanta solo Postgres 17.

## Arranque y verificación

- DB: `docker compose up -d db` desde la raíz. Defaults `skilllink/skilllink` en `:5432`.
- `.env.example` existe, pero ojo: Compose lee `.env` para `POSTGRES_*`; Spring Boot **no** carga `.env` con esta config: exporta `DB_*`, `JWT_SECRET`, `JWT_COOKIE_SECURE` y `CORS_ORIGINS` en el shell o en el IDE. Si cambias credenciales, cambia ambos bloques.
- Backend: `cd backend && ./mvnw spring-boot:run` (usa el wrapper; requiere Java 25).
- `./mvnw test` / `./mvnw -Dtest=BackendApplicationTests test` es un `@SpringBootTest` real: necesita la DB viva y Flyway; sin ella falla con `Connection refused`. No es un test unitario aislado.
- Frontend: `cd frontend && npm ci && npm start` → `http://localhost:4200`. `proxy.conf.json` reenvía `/api` a `:8080`; en el código las URLs son `/api/v1/...` relativas, nunca `localhost:8080`.
- Tests: `CI=1 npm test -- --watch=false` (Vitest). Un solo spec: `CI=1 npm test -- --include src/app/app.spec.ts --watch=false`; pasar la ruta como argumento posicional rompe el CLI. No hay script de lint/typecheck: `npm run build` es la validación TS real.
- El README de `frontend/` es boilerplate: menciona `ng e2e`, pero no hay framework/config de e2e. No lo uses como verificación.

## Esquema y datos

- Fuente de verdad: `backend/src/main/resources/db/migration/`. `ddl-auto=validate`: cambiar una entidad sin agregar `Vn__*.sql` rompe el arranque. No edites migraciones ya aplicadas (`baseline-on-migrate=true`).
- `V1__schema.sql` = esquema; `V2__seed.sql` = datos maestros (regiones/comunas/categorías). Los diagramas y `docs/bd-ejemplo.sql` son referencia.
- `DevDataSeeder` (perfil `!prod`) crea cuentas/servicios demo solo si `personas` está vacía; contraseña común `Password123`. Si la DB ya tiene datos, no se re-ejecuta.
- `JWT_SECRET` ≥32 bytes; el default dev vive en `app.jwt.dev-secret` y el perfil `prod` falla en arranque si se usa. `JWT_COOKIE_SECURE=false` es solo para http local (`true` con HTTPS); `CORS_ORIGINS` por defecto `http://localhost:4200`.

## Reglas no obvias del código

- `docs/CONTEXT.md` es la spec de producto. Si choca con configuración o código, verifica la fuente ejecutable y corrige el doc. Ejemplo real: dice `Agregar*Request` y `CorsConfig/JwtConfig`; el código usa `Crear*Request` y `SecurityConfig/JwtProperties`.
- Backend: `controller/` recibe `models/requests/` y devuelve `models/dto/`; nunca exponer entidades JPA. Autorización por dueño (`perfil.persona_id` == id del JWT), no por rol de "trabajador". Rutas `/api/v1/admin/**` exigen `ROLE_ADMIN` (acciones destructivas con audit log). Precios `BigDecimal`/`NUMERIC(10,2)`, fechas `LocalDate`/`LocalDateTime`.
- Contacto (email/teléfono) solo se revela cuando existe solicitud `ACEPTADA`. No lo expongas en catálogo/perfil público ni inventes mocks de API para "probar".
- Auth: access token solo en memoria; refresh en cookie `HttpOnly; SameSite=Strict`, path `/api/v1/auth`, hasheada en DB. El interceptor hace **un** refresh en 401 (rutas no-auth explícitas excluidas: login/register/refresh/logout; `/auth/me` sí refresca); no persistas tokens en `localStorage`.
- Frontend: Angular standalone, zoneless, Signals, CSR, sin SSR/Material; rutas lazy en `app.routes.ts`; contratos de API espejo en `core/models.ts`. Los datos vienen siempre de la API.
- Fuera del alcance por el momento: pagos, chat, reseñas, notificaciones y upload de imágenes (solo `imagen_url` externa).
