---
name: SkillLink
description: Marketplace local para conectar trabajadores independientes con clientes en Chile.
colors:
  ink: "#17312f"
  ink-soft: "#4d6462"
  ink-muted: "#5c706e"
  paper: "#f7faf9"
  paper-warm: "#edf3f2"
  surface: "#ffffff"
  surface-hover: "#f9fcfb"
  line: "#d7e5e2"
  line-strong: "#c5d8d4"
  taller-teal: "#0f766e"
  taller-teal-deep: "#115e59"
  taller-teal-wash: "#e6f4f2"
  craft-amber: "#d97706"
  signal-red: "#dc2626"
typography:
  display:
    fontFamily: "Archivo, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    fontSize: "3rem"
    fontWeight: 800
    lineHeight: 1.15
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Archivo, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    fontSize: "2rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Archivo, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    fontSize: "1.15rem"
    fontWeight: 700
    lineHeight: 1.35
    letterSpacing: "0em"
  body:
    fontFamily: "Archivo, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "0em"
  label:
    fontFamily: "Archivo, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    fontSize: "0.82rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "0.04em"
rounded:
  sm: "8px"
  md: "12px"
  lg: "16px"
  pill: "999px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "40px"
  section: "80px"
components:
  button-primary:
    backgroundColor: "{colors.taller-teal}"
    textColor: "{colors.surface}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "12px 28px"
  button-primary-hover:
    backgroundColor: "{colors.taller-teal-deep}"
    textColor: "{colors.surface}"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "12px 28px"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.taller-teal}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "12px 28px"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "24px"
  input:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "12px 16px"
  chip:
    backgroundColor: "{colors.taller-teal-wash}"
    textColor: "{colors.taller-teal}"
    rounded: "{rounded.pill}"
    padding: "4px 10px"
---

# Sistema de diseño: SkillLink

## Descripción general
**Creative North Star: "El Taller de Barrio"**

SkillLink se ve como un taller de confianza en una calle conocida: ordenado, cercano y honesto. No es una plataforma financiera fría ni un marketplace ruidoso; es el lugar donde una persona muestra su oficio con orgullo y otra persona encuentra ayuda sin desconfiar. La interfaz privilegia la claridad sobre el lucimiento: superficies limpias, jerarquía directa y detalles que hacen sentir que hay una persona real detrás de cada servicio.

La paleta se apoya en verdes profundos y papeles claros para transmitir trabajo bien hecho, calma y confiabilidad local. El acento verde azulado (Taller Teal, `#0f766e`) funciona como la señal de acción y de identidad —como el letrero cuidado de un local que sabe lo que hace— mientras los neutros verdosos evitan el blanco clínico y mantienen calidez sobria. La personalidad es práctica y respetuosa: habla claro, no exagera, y deja que la oferta del trabajador sea la protagonista.

Se rechaza explícitamente lo siguiente: gradientes decorativos agresivos o estética "startup neón"; dark mode como identidad por defecto; tipografías display ostentosas que compitan con el oficio; ilustraciones genéricas de SaaS; tarjetas sobrecargadas con métricas falsas o badges de urgencia; y cualquier patrón que oculte el contacto o simule confianza (contadores inflados, "verificado" sin sustento). En SkillLink, la confianza se construye con información concreta y contacto consentido.

**Key Characteristics:**
- **Cercano pero serio:** tono local y humano, presentado con orden y legibilidad.
- **Acción clara:** un solo acento principal (Taller Teal) guía botones, enlaces activos y focos.
- **Superficies útiles:** tarjetas y paneles blancos sobre papel verdoso suave, con bordes visibles y sombras discretas.
- **Sin humo:** sin métricas inventadas, sin adornos que no ayuden a comparar o contactar.

## Colores
Paleta de papel claro y tinta verdosa, con un acento de taller confiable. El verde no es "tech"; es oficio cuidado.

### Primario
- **Taller Teal** (`#0f766e` / `--accent`): acción principal, enlaces activos, íconos destacados y foco. El color de la puerta abierta.
- **Taller Teal Profundo** (`#115e59` / `--accent-hover`): estado hover/activo de acciones primarias; también usado en textos de estado exitoso.
- **Lavado de Taller** (`#e6f4f2` / `--accent-light`): fondos suaves para íconos, badges de categoría y halos de foco.

### Secundario
- **Ámbar de Oficio** (`#d97706` / `--premium-badge`, `--star`): señal puntual de valor/calificación. Uso acotado; no compite con la acción principal.

### Terciario
- **Rojo Señal** (`#dc2626` / `--danger`): errores y acciones destructivas (eliminar). Reservado para riesgo real.

### Neutral
- **Tinta de Taller** (`#17312f` / `--text-primary`): texto principal y encabezados.
- **Tinta Suave** (`#4d6462` / `--text-secondary`): texto de apoyo y descripciones.
- **Tinta Apagada** (`#5c706e` / `--text-muted`): metadatos, placeholders y texto terciario. Contraste verificado ≥4.6:1 sobre blanco, papel y papel cálido.
- **Papel de Mostrador** (`#f7faf9` / `--bg-primary`): fondo base de la app.
- **Papel Cálido** (`#edf3f2` / `--bg-secondary`): secciones alternas y rellenos suaves.
- **Superficie** (`#ffffff` / `--bg-card`): tarjetas, formularios y menús.
- **Superficie en Reposo** (`#f9fcfb` / `--bg-card-hover`): hover sutil de superficies.
- **Línea** (`#d7e5e2` / `--border`): bordes y divisores por defecto.
- **Línea Fuerte** (`#c5d8d4` / `--border-light`): bordes de controles y énfasis leve.

### Reglas con nombre
**The One Accent Rule.** Taller Teal es la única voz de acción. Ámbar de Oficio solo marca valor/calificación puntual y Rojo Señal solo marca error o peligro; nunca se usan como rellenos decorativos de sección.
**The Paper, Not White Rule.** El fondo base es Papel de Mostrador (`#f7faf9`), no blanco puro. El blanco queda reservado a Superficie (`#ffffff`) para que las tarjetas se lean como objetos apoyados sobre el mostrador.

## Tipografía
**Display / Body / UI Font:** Archivo (`Archivo`, con fallback de sistema `-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`), cargada en pesos 400–800. Archivo aporta una grotesca robusta de raíz de señalética, buena legibilidad en UI densa y carácter de oficio sin volverse decorativa; se usa con sobriedad, no como gesto tipográfico protagonista.

### Jerarquía
- **Display** (800, 3rem / 48px, line-height 1.15, tracking -0.03em): titular hero. Uso exclusivo para la promesa principal de una página de entrada.
- **Headline** (700, 2rem / 32px, line-height 1.2, tracking -0.02em): títulos de sección y páginas (`.section-title`, encabezados de página).
- **Title** (700, ~1.05–1.2rem, line-height 1.35): nombres de tarjetas, bloques y subtítulos internos. Debe leerse rápido al escanear.
- **Body** (400–500, 0.92–1rem, line-height 1.6 en la base y 1.7 en notas de apoyo `.texto-suave`): descripciones, texto explicativo y contenido de soporte. El largo de línea cómodo y el interlineado amplio son obligatorios.
- **Label** (600–700, 0.75–0.9rem, tracking 0.02–0.06em cuando es mayúscula): botones, badges, etiquetas de formulario y metadatos de acción. Las etiquetas en mayúscula se reservan para micro-contexto (eyebrow/badges), no para párrafos.

## Layout
El contenido vive en un contenedor central de ancho máximo `1200px` (`--max-width`) con padding lateral de `24px` (`.container`). La página es vertical, con ritmo de secciones generoso (`80px` arriba/abajo en escritorio, reducido a `50px` en móvil).

La grilla principal es de 3 columnas para catálogos y tarjetas (`.services-grid`, `.solution-grid`, `.professionals-grid`) y colapsa a 2 columnas bajo `1024px` y a 1 columna bajo `768px`. Las vistas de detalle usan composición 2 columnas contenido + aside (`1fr 340/360px`) que colapsa a una columna en tablet/móvil. El header es fijo (`70px`, `--header-height`) con blur suave sobre el fondo.

El espaciado es pragmático (base 4/8px observada: 8, 10, 12, 14, 16, 20, 24, 32, 40, 48). No hay sistema de grid rígido visible: la consistencia viene del contenedor, los gaps de grilla (20–32px) y el padding de tarjeta (20–32px).

## Altura y profundidad
Filosofía **suave y funcional**: la interfaz es casi plana; la profundidad solo aclara jerarquía.

- **Bordes primero:** la separación por defecto es `1px` sólido (`--border` / `--border-light`) sobre superficie blanca.
- **Sombras suaves:** sombras pequeñas y de baja opacidad, usadas en tarjetas/reposo y elevación de menús.
- **Sin dramatismo:** nada de sombras duras, negras o de gran desplazamiento. El hover eleva levemente (`translateY(-2px/-4px)`) y refuerza borde/sombra, nunca cambia el modelo visual.

**Shadow Vocabulary**
- **sm** (`0 1px 2px rgba(23, 49, 47, 0.06)`): controles/superficies en reposo sutil.
- **md** (`0 6px 18px rgba(23, 49, 47, 0.08)`): hover de tarjetas.
- **lg** (`0 12px 30px rgba(23, 49, 47, 0.1)`): dropdowns/menús flotantes.
- **glow** (`0 8px 24px rgba(15, 118, 110, 0.12)`): realce opcional de hover primario; usar con moderación.

**The Border Before Shadow Rule.** Una tarjeta o panel se define primero por su borde y su superficie; la sombra solo aparece para indicar interacción o flotación (hover, dropdown), no como decoración permanente pesada.

## Formas
Radios moderados y consistentes: `8px` (`--radius-sm`) para botones, inputs, íconos y chips pequeños; `12px` (`--radius-md`) para tarjetas y paneles; `16px` (`--radius-lg`) para contenedores grandes (formularios/auth); `20px` (`--radius-xl`) reservado. Avatares usan círculo completo (`50%`) o radio medio según contexto.

Las formas son rectangulares y estables; no hay blobs, recortes diagonales ni máscaras expresivas. Los indicadores de estado usan píldora/redondeo completo (`999px`/`20px`) para sentirse compactos y legibles.

## Componentes

### Botones
Sólidos, legibles, sin gradiente. Radio `8px`, padding `12px 28px` (sm: `8px 18px`, lg: `14px 36px`), peso 600.
- **Primary:** fondo Taller Teal (`#0f766e`), texto blanco. Hover: `#115e59`, leve elevación y sombra `glow`. Es la única acción dominante por bloque.
- **Secondary:** fondo transparente, texto Tinta de Taller, borde `1.5px` Línea Fuerte. Hover: borde/texto Taller Teal.
- **Outline:** transparente con borde/texto Taller Teal; hover invierte a fondo Taller Teal con texto blanco.
- **Disabled:** opacidad `0.55` en controles realmente deshabilitados (paginación); para acciones que permanecen en el orden de tabulación se usa `aria-disabled="true"` con fondo Papel Cálido, borde Línea y texto Tinta Suave (sin perder foco).
- **Focus visible:** anillo `2px` Taller Teal con offset `2px` (global `:focus-visible`).

### Fichas / Insignias
Píldoras pequeñas neutras (Papel Cálido/Superficie, borde Línea, Tinta Suave) para categoría/estado informativo. El acento Taller Teal se reserva a acciones, filtros activos removibles y foco; nunca como relleno de datos. Badges de valor usan Ámbar de Oficio con texto blanco. Texto corto, peso 600–700.

### Filtros de catálogo (borrador vs aplicado)
Los controles del panel (`Qué necesitas`, `Categoría`, `Comuna`) editan un borrador que solo se aplica al pulsar **Buscar** (o con Enter dentro del `<form role="search">`). Mientras hay cambios pendientes, junto a las acciones aparece `Cambios sin aplicar` y el toggle de filtros muestra un punto; **Buscar** queda activo. Sin cambios pendientes, el botón usa `aria-disabled="true"` pero permanece enfocable y activarlo no es mudo: avisa que los filtros ya están aplicados o, si hubo un fallo, reintenta la búsqueda. Los chips de **Filtros activos** reflejan solo lo aplicado en la URL y se quitan al instante: quitar un chip, limpiar o paginar navega y refiltra de inmediato. La URL es la fuente de verdad para deep links y atrás/adelante; `q`, `categoria`, `comuna` y `page` se normalizan/validan contra los maestros antes de pedir y una página fuera de rango ofrece volver a la página 1. Quitar un chip descarta solo el borrador de esa dimensión; los borradores de las otras dimensiones se conservan. Al quitar todos los filtros aplicados aparece una línea compacta con **Deshacer** durante 10 s; cualquier otra acción (Buscar, quitar un chip, paginar o reintentar) la cancela. En móvil, cuando el panel sale de pantalla, queda una barra sticky con el toggle y **Buscar**; el toggle devuelve el scroll al panel y abre los selects. Se mantiene el `<select>` nativo etiquetado: no se sustituye por typeahead. La cobertura regional sigue diciendo “Gran Santiago” porque esa es la data sembrada; derivarla del backend requiere un contrato nuevo y queda fuera del alcance por el momento.

### Estados vacíos y errores
Un vacío con filtros ofrece quitar cada filtro aplicado (como máximo tres) y, si hay más de uno, quitar todos; un vacío sin oferta pública queda dirigido al trabajador con **Publicar servicio** como acción primaria y **Ver categorías** como secundaria. Los fallos de red/servidor muestran **Reintentar**; un fallo de recurso no encontrado (`404/400` sin filtro recuperable) evita ofrecer un reintento inútil. Los anuncios de estado usan una live region polite; los errores accionados por el usuario mueven el foco al encabezado del estado (sin duplicar con `role="alert"`). La paginación queda fuera de `#resultados`, así que sigue operable mientras la grilla está `inert`: muestra extremos, página actual y vecinas con elipsis, mantiene el foco en el botón pulsado y anuncia el cambio por la live region.

### Cards (Servicio / Categoría / Perfil)
Superficie blanca, borde `1px` Línea, radio `12px`, sombra mínima en reposo. El contenido se ordena: imagen (solo si existe) → categoría/ícono compacto → título → descripción/meta → pie con precio/acción. El precio se muestra en Tinta de Taller (dato, no acción); el acento Taller Teal queda para el hover de la tarjeta, el foco y la acción primaria. Hover: borde Taller Teal, elevación `-4px`, sombra `md`. La imagen superior (cuando existe) usa altura fija de `200px` y `object-fit: cover`; sin `imagenUrl`, no se reserva ese bloque: la cabecera muestra un ícono compacto de categoría para que cobertura y precio suban en la tarjeta. Si el catálogo filtra por una categoría, la tarjeta omite el badge repetido. `+N` comunas es un `<button>` con `aria-expanded`/`aria-controls`; al expandir, la lista extra queda acotada con scroll para no estirar toda la fila.

### Inputs / Select / Textarea
Fondo Papel de Mostrador (`#f7faf9`), borde `1px` Línea, radio `8px`, padding `12px 16px`. Placeholder en Tinta Apagada. Focus: borde Taller Teal + halo `0 0 0 3px` Lavado de Taller. Error de campo en rojo señal (`#b91c1c`) bajo el control.

### Navegación (Header)
Header fijo, fondo papel translúcido con blur (`rgba(247,250,249,0.92)`), borde inferior Línea. Links en Tinta Suave; activo/hover en Taller Teal, activo con subrayado de `2px`. En móvil colapsa a menú vertical.

### Alertas
Bloques de feedback con borde suave y fondo tintado: error (rojo claro), éxito (verde/teal claro), info (ámbar claro). Se usan para estado del sistema, nunca como decoración.

## Do's and Don'ts

### Do:
- **Do** usar Taller Teal (`#0f766e`) como única acción primaria por bloque y reservar Ámbar (`#d97706`) para calificación/valor puntual.
- **Do** mantener superficies blancas (`#ffffff`) sobre fondo Papel de Mostrador (`#f7faf9`) con borde `1px` `#d7e5e2` como separación por defecto.
- **Do** escribir copy concreto y local (comuna, oficio, precio estimado, consentimiento de contacto); la confianza sale de datos reales.
- **Do** preservar estados visibles: `:focus-visible` con anillo Taller Teal, hover con cambio de borde/elevación leve, disabled al `0.55`.
- **Do** respetar el contenedor de `1200px`, el ritmo de sección de `80px` y el colapso de grillas a 1 columna en móvil.

### Don't:
- **Don't** introducir un segundo color de acción ni gradientes llamativos; el degradado existente de marca (`#0f766e → #0d9488`) se limita a acentos puntuales (logo/hero suave).
- **Don't** usar sombras duras o negras; la elevación máxima es `0 12px 30px rgba(23,49,47,0.1)`.
- **Don't** mostrar email/teléfono en catálogo o perfil público; el contacto solo se revela tras solicitud `ACEPTADA` (regla de producto).
- **Don't** inventar métricas, badges de "verificado" o conteos sociales sin respaldo de datos reales.
- **Don't** usar tipografías display ajenas al sistema ni pesos decorativos que rompan la sobriedad funcional de Archivo.
