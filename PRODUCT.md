# Producto

<!-- impeccable:product-schema 1 -->

## Plataforma

web

## Usuarios

- Usuario principal: trabajador independiente o emprendedor en Chile que ofrece servicios y necesita visibilidad/comercialización digital de sus habilidades. Trabaja de forma independiente o informal, publica su perfil y servicios, define cobertura por comunas y gestiona solicitudes de contacto.
- Usuario secundario: persona en Chile que busca un servicio específico, compara opciones por categoría y comuna, y solicita contacto con un proveedor.
- Visitante (no autenticado): puede explorar catálogo y perfiles públicos resumidos, pero no ve datos de contacto ni puede publicar/solicitar.

## Propósito del Producto

SkillLink conecta trabajadores independientes con clientes que requieren servicios específicos en Chile. Prioriza la oferta del trabajador (perfil, experiencia/certificaciones declaradas, cobertura geográfica y servicios con tarifa estimada) por sobre la lógica de un portal de empleo tradicional.
Éxito de esta etapa: validar el flujo end-to-end con datos reales — registro/login, creación de perfil, publicación/gestión de servicios, búsqueda/filtrado, solicitud de contacto y aceptación/rechazo con revelación de contacto solo al aceptar.

## Posicionamiento

Directorio/orquestador de oferta de servicios por trabajador (no bolsa de empleo): el trabajador publica lo que ofrece, con cobertura por comuna y rango de precio, y el cliente llega por búsqueda/filtrado. Mecanismo diferenciador confirmado: la identidad es neutra (una misma persona puede ser cliente y trabajador) y "ser trabajador" es un estado activado al crear perfil, no un rol rígido de alta.

## Contexto Operativo

- Uso en navegador web (app Angular CSR) conectada a API Spring Boot; en desarrollo se usa proxy `/api` → backend local.
- Geografía operativa: Chile, organizada como Región → Comuna; la cobertura del trabajador se define por comunas.
- Contexto de uso: trabajador publica/actualiza su oferta y responde solicitudes; cliente busca por categoría/comuna/texto y decide a quién contactar.
- Autenticación por email + contraseña; sesión con access token en memoria y refresh token en cookie HttpOnly (no persistencia de tokens en `localStorage`).

## Capacidades y Limitaciones

Capacidades confirmadas del proyecto:

- Registro, login, refresh y logout (JWT propio).
- Catálogo público de categorías y servicios con filtro por categoría, comuna y texto; detalle de servicio y perfil público por `username`.
- Creación/edición del perfil propio (incluye `username`, descripción, experiencia, CV resumido, comunas de cobertura y certificaciones declaradas).
- CRUD de servicios propios (crear/editar/pausar/baja lógica), con precio en rango (`precio_min`/`precio_max`, CLP por defecto en modelo) e `imagen_url` externa opcional.
- Solicitudes de contacto: creación por usuario autenticado; listado de enviadas/recibidas; aceptar/rechazar por dueño del servicio.
- Privacidad de contacto: email/teléfono se exponen solo cuando existe solicitud `ACEPTADA` entre solicitante y dueño del servicio.

Restricciones y decisiones duraderas:

- No incluido por el momento: pagos/pasarela/contratación formal, mensajería/chat, reseñas/calificaciones, membresía premium real, notificaciones email/push, subida de imágenes (solo URL externa).
- Autorización por dueño del recurso (`perfil.persona_id` == identidad JWT). Panel admin (`/api/v1/admin/**`, rol `ADMIN`): gestión de usuarios, moderación de servicios, validación de certificaciones, CRUD de catálogos y métricas; acciones destructivas auditadas.
- Datos reales desde API (sin mocks). Esquema de BD versionado con Flyway; entidades JPA no se exponen en la API.
- Idioma/mercado: español, Chile. Moneda manejada en modelo (`CLP` por defecto).
- Decisión abierta: estrategia de crecimiento/adopción post-validación (piloto local vs. expansión) no definida.

## Compromisos de la marca

- Nombre: SkillLink.
- Tagline existente en la app: "Conecta tu talento" (usada en título de home).
- Identidad/tono de marca más allá del nombre y tagline: no definido como compromiso durable.
- Activos de marca dedicados (logo formal, paleta/typography de marca): no confirmados en repo más allá de la implementación actual.

## Pruebas disponibles

- Contexto y decisiones de producto/técnicas: `docs/CONTEXT.md`.
- Implementación real (fuente ejecutable): backend Spring Boot (`backend/`) y frontend Angular (`frontend/src/app`).
- Esquema y datos maestros: `backend/src/main/resources/db/migration/V1__schema.sql`, `V2__seed.sql`.
- Referencia de modelo (no fuente de verdad): `docs/bd-ejemplo.sql`, diagramas `docs/modelo-*.png`.
- Ausencias a no fabricar: sin métricas de uso, sin testimonios/casos de estudio, sin precios comerciales/planes reales, sin evidencia de validación con usuarios, sin activos de marca formales confirmados.

## Principios del producto

- Oferta primero: la propuesta de valor se construye desde el perfil y los servicios del trabajador, no desde vacantes.
- Confianza con datos mínimos: mostrar información útil públicamente, pero revelar contacto solo tras aceptación explícita.
- Identidad neutra y flexible: una persona puede actuar como cliente y como trabajador sin duplicar cuentas ni roles rígidos.
- Veracidad operativa: el producto refleja capacidades reales del proyecto; no prometer ni simular funciones no implementadas (pagos, chat, reseñas, verificación/admin).
- Simplicidad de punta a punta: priorizar flujos claros y completos sobre amplitud de features.

## Accesibilidad e Inclusión

- Sin estándar de accesibilidad ni necesidades de inclusión específicas confirmadas aún (pendiente de definir).
