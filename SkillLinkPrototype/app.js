// ===== SKILLLINK - MOCK DATA & APP LOGIC =====

// ===== CATEGORIES =====
const categorias = [
  { id: 1, nombre: "Fitness", descripcion: "Entrenadores personales, nutricionistas y coaches deportivos", icono: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>', servicios: 45 },
  { id: 2, nombre: "Programación", descripcion: "Desarrolladores web, móvil y software", icono: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>', servicios: 89 },
  { id: 3, nombre: "Gasfitería", descripcion: "Instalación y reparación de sistemas de agua", icono: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>', servicios: 34 },
  { id: 4, nombre: "Electricidad", descripcion: "Instalaciones eléctricas y mantenimiento", icono: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>', servicios: 52 },
  { id: 5, nombre: "Fotografía", descripcion: "Fotógrafos profesionales para eventos y productos", icono: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="12" cy="12" r="3"/></svg>', servicios: 67 },
  { id: 6, nombre: "Carpintería", descripcion: "Muebles a medida y reparaciones", icono: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>', servicios: 41 },
  { id: 7, nombre: "Marketing Digital", descripcion: "Especialistas en redes sociales y publicidad online", icono: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>', servicios: 73 },
  { id: 8, nombre: "Diseño Gráfico", descripcion: "Diseñadores de logos, branding y contenido visual", icono: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r=".5"/><circle cx="17.5" cy="10.5" r=".5"/><circle cx="8.5" cy="7.5" r=".5"/><circle cx="6.5" cy="12.5" r=".5"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.555C21.965 6.012 17.461 2 12 2z"/></svg>', servicios: 58 },
  { id: 9, nombre: "Clases Particulares", descripcion: "Profesores de matemáticas, idiomas y más", icono: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>', servicios: 62 },
  { id: 10, nombre: "Belleza", descripcion: "Peluqueros, maquilladores y estilistas", icono: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/><path d="M12 3v12"/><path d="M5 21h14"/></svg>', servicios: 48 },
  { id: 11, nombre: "Limpieza", descripcion: "Servicios de limpieza para hogar y oficina", icono: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>', servicios: 39 },
  { id: 12, nombre: "Gaming", descripcion: "Coaches de videojuegos y streamers", icono: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"/><line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><circle cx="17" cy="10" r="1"/><circle cx="15" cy="14" r="1"/></svg>', servicios: 28 },
];

// ===== REGIONES / CIUDADES / COMUNAS =====
const regiones = [
  { id: 1, nombre: "Metropolitana" },
  { id: 2, nombre: "Valparaíso" },
  { id: 3, nombre: "Biobío" },
];

const ciudades = [
  { id: 1, nombre: "Santiago", regionId: 1 },
  { id: 2, nombre: "Valparaíso", regionId: 2 },
  { id: 3, nombre: "Concepción", regionId: 3 },
];

const comunas = [
  { id: 1, nombre: "Las Condes", ciudadId: 1 },
  { id: 2, nombre: "Providencia", ciudadId: 1 },
  { id: 3, nombre: "Maipú", ciudadId: 1 },
  { id: 4, nombre: "Viña del Mar", ciudadId: 2 },
  { id: 5, nombre: "Concepción", ciudadId: 3 },
];

// ===== MEMBRESIAS =====
const membresias = [
  { id: 1, nombre: "Gratis" },
  { id: 2, nombre: "Premium" },
];

// ===== PROFESIONALES DESTACADOS =====
const profesionales = [
  {
    id: 1,
    nombre: "Carlos",
    apPaterno: "Mendoza",
    rol: "Entrenador Personal",
    ciudad: "Santiago",
    comuna: "Las Condes",
    rating: 4.9,
    reviews: 127,
    precio: 25000,
    membresiaId: 1,
    verificado: true,
    categoriaId: 1,
  },
  {
    id: 2,
    nombre: "María",
    apPaterno: "González",
    rol: "Desarrolladora Full Stack",
    ciudad: "Valparaíso",
    comuna: "Viña del Mar",
    rating: 5,
    reviews: 89,
    precio: 45000,
    membresiaId: 1,
    verificado: true,
    categoriaId: 2,
  },
  {
    id: 3,
    nombre: "Roberto",
    apPaterno: "Silva",
    rol: "Fotógrafo de Eventos",
    ciudad: "Santiago",
    comuna: "Providencia",
    rating: 4.8,
    reviews: 156,
    precio: 80000,
    membresiaId: 1,
    verificado: true,
    categoriaId: 5,
  },
  {
    id: 4,
    nombre: "Andrea",
    apPaterno: "Torres",
    rol: "Diseñadora Gráfica",
    ciudad: "Concepción",
    comuna: "Concepción",
    rating: 4.9,
    reviews: 94,
    precio: 35000,
    membresiaId: 2,
    verificado: true,
    categoriaId: 8,
  },
  {
    id: 5,
    nombre: "Luis",
    apPaterno: "Ramírez",
    rol: "Electricista Certificado",
    ciudad: "Santiago",
    comuna: "Maipú",
    rating: 4.7,
    reviews: 203,
    precio: 30000,
    membresiaId: 2,
    verificado: true,
    categoriaId: 4,
  },
  {
    id: 6,
    nombre: "Daniela",
    apPaterno: "Morales",
    rol: "Coach de Marketing Digital",
    ciudad: "Santiago",
    comuna: "Las Condes",
    rating: 5,
    reviews: 78,
    precio: 40000,
    membresiaId: 2,
    verificado: true,
    categoriaId: 7,
  },
];

// ===== SERVICIOS =====
const servicios = [
  {
    id: 1,
    nombre: "Entrenamiento Personalizado",
    descripcion:
      "Sesiones de entrenamiento adaptadas a tus objetivos, ya sea pérdida de peso, ganancia muscular o preparación deportiva.",
    categoriaId: 1,
    trabajadorId: 1,
    precioMin: 20000,
    precioMax: 35000,
    tipoPrecio: "por sesión",
    moneda: "CLP",
    estado: "activo",
    rating: 4.9,
    reviews: 45,
  },
  {
    id: 2,
    nombre: "Desarrollo Web Full Stack",
    descripcion:
      "Desarrollo de aplicaciones web completas con React, Node.js y bases de datos SQL/NoSQL.",
    categoriaId: 2,
    trabajadorId: 2,
    precioMin: 40000,
    precioMax: 80000,
    tipoPrecio: "por proyecto",
    moneda: "CLP",
    estado: "activo",
    rating: 5,
    reviews: 32,
  },
  {
    id: 3,
    nombre: "Fotografía de Eventos Sociales",
    descripcion:
      "Cobertura fotográfica profesional para matrimonios, cumpleaños y eventos corporativos.",
    categoriaId: 5,
    trabajadorId: 3,
    precioMin: 60000,
    precioMax: 150000,
    tipoPrecio: "por evento",
    moneda: "CLP",
    estado: "activo",
    rating: 4.8,
    reviews: 67,
  },
  {
    id: 4,
    nombre: "Diseño de Marca e Identidad Visual",
    descripcion:
      "Creación completa de identidad de marca: logo, paleta de colores, tipografía y manual de marca.",
    categoriaId: 8,
    trabajadorId: 4,
    precioMin: 80000,
    precioMax: 200000,
    tipoPrecio: "por proyecto",
    moneda: "CLP",
    estado: "activo",
    rating: 4.9,
    reviews: 28,
  },
  {
    id: 5,
    nombre: "Instalación Eléctrica Residencial",
    descripcion:
      "Instalación, reparación y mantención de sistemas eléctricos para hogares y departamentos.",
    categoriaId: 4,
    trabajadorId: 5,
    precioMin: 25000,
    precioMax: 60000,
    tipoPrecio: "por visita",
    moneda: "CLP",
    estado: "activo",
    rating: 4.7,
    reviews: 89,
  },
  {
    id: 6,
    nombre: "Estrategia de Marketing Digital",
    descripcion:
      "Planificación y ejecución de campañas en redes sociales, SEO y publicidad pagada.",
    categoriaId: 7,
    trabajadorId: 6,
    precioMin: 35000,
    precioMax: 90000,
    tipoPrecio: "mensual",
    moneda: "CLP",
    estado: "activo",
    rating: 5,
    reviews: 41,
  },
  {
    id: 7,
    nombre: "Plan Nutricional Deportivo",
    descripcion:
      "Planes de alimentación personalizados para atletas y personas activas.",
    categoriaId: 1,
    trabajadorId: 1,
    precioMin: 15000,
    precioMax: 25000,
    tipoPrecio: "mensual",
    moneda: "CLP",
    estado: "activo",
    rating: 4.8,
    reviews: 33,
  },
  {
    id: 8,
    nombre: "Desarrollo de Apps Móviles",
    descripcion:
      "Aplicaciones nativas e híbridas para iOS y Android con diseño UX/UI incluido.",
    categoriaId: 2,
    trabajadorId: 2,
    precioMin: 100000,
    precioMax: 500000,
    tipoPrecio: "por proyecto",
    moneda: "CLP",
    estado: "activo",
    rating: 5,
    reviews: 18,
  },
  {
    id: 9,
    nombre: "Reparación de Cañerías",
    descripcion:
      "Servicio de gasfitería integral: reparación de filtraciones, cambio de llaves y destapar cañerías.",
    categoriaId: 3,
    trabajadorId: 5,
    precioMin: 20000,
    precioMax: 45000,
    tipoPrecio: "por visita",
    moneda: "CLP",
    estado: "activo",
    rating: 4.6,
    reviews: 55,
  },
  {
    id: 10,
    nombre: "Sesión Fotográfica Profesional",
    descripcion:
      "Sesiones de retrato, book profesional y fotografía de producto para emprendedores.",
    categoriaId: 5,
    trabajadorId: 3,
    precioMin: 40000,
    precioMax: 80000,
    tipoPrecio: "por sesión",
    moneda: "CLP",
    estado: "activo",
    rating: 4.9,
    reviews: 52,
  },
  {
    id: 11,
    nombre: "Muebles a Medida",
    descripcion:
      "Diseño y fabricación de muebles personalizados en madera: repisas, escritorios, closets.",
    categoriaId: 6,
    trabajadorId: 1,
    precioMin: 80000,
    precioMax: 300000,
    tipoPrecio: "por proyecto",
    moneda: "CLP",
    estado: "activo",
    rating: 4.7,
    reviews: 19,
  },
  {
    id: 12,
    nombre: "Community Manager",
    descripcion:
      "Gestión completa de redes sociales: creación de contenido, programación y análisis de métricas.",
    categoriaId: 7,
    trabajadorId: 6,
    precioMin: 30000,
    precioMax: 60000,
    tipoPrecio: "mensual",
    moneda: "CLP",
    estado: "activo",
    rating: 4.8,
    reviews: 36,
  },
];

// ===== CERTIFICACIONES =====
const certificaciones = [
  {
    id: 1,
    nombre: "Certificación Personal Trainer NSCA",
    entidad: "NSCA International",
    fecha: "2023-03-15",
    trabajadorId: 1,
  },
  {
    id: 2,
    nombre: "AWS Certified Developer",
    entidad: "Amazon Web Services",
    fecha: "2024-01-20",
    trabajadorId: 2,
  },
  {
    id: 3,
    nombre: "Certificación SEC Clase D",
    entidad: "SEC Chile",
    fecha: "2022-11-10",
    trabajadorId: 5,
  },
  {
    id: 4,
    nombre: "Google Ads Certification",
    entidad: "Google",
    fecha: "2024-06-05",
    trabajadorId: 6,
  },
  {
    id: 5,
    nombre: "Adobe Certified Expert",
    entidad: "Adobe",
    fecha: "2023-08-22",
    trabajadorId: 4,
  },
];

// ===== PERFILES =====
const perfiles = [
  {
    id: 1,
    trabajadorId: 1,
    username: "carlos.mendoza",
    descripcion:
      "Entrenador personal certificado con más de 8 años de experiencia ayudando a personas a alcanzar sus metas fitness. Especializado en entrenamiento funcional y preparación deportiva.",
    contacto: "carlos.mendoza@email.com",
    telefono: "+56 9 1234 5678",
    experiencia: "8 años",
    resumenCV:
      "Profesional del fitness con certificaciones internacionales. Experiencia en gimnasios de alto rendimiento y entrenamiento personalizado a domicilio.",
  },
  {
    id: 2,
    trabajadorId: 2,
    username: "maria.gonzalez",
    descripcion:
      "Desarrolladora Full Stack con pasión por crear soluciones tecnológicas innovadoras. Dominio de React, Node.js, Python y arquitectura cloud.",
    contacto: "maria.gonzalez@email.com",
    telefono: "+56 9 2345 6789",
    experiencia: "6 años",
    resumenCV:
      "Ingeniera informática con experiencia en startups y empresas tech. Especialista en desarrollo web moderno y metodologías ágiles.",
  },
];

// ===== CURRENT USER (DEMO) =====
let currentUser = {
  tipo: "trabajador", // 'trabajador' o 'cliente'
  perfilId: 1,
  trabajadorId: 1,
  nombre: "Carlos",
  apPaterno: "Mendoza",
};

// ===== FORMAT HELPERS =====
function formatPrice(value) {
  return "$" + new Intl.NumberFormat("es-CL").format(value);
}

function getCategoriaNombre(id) {
  const cat = categorias.find((c) => c.id === id);
  return cat ? cat.nombre : "General";
}

function getCategoriaIcono(id) {
  const cat = categorias.find((c) => c.id === id);
  return cat ? cat.icono : '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/></svg>';
}

function getTrabajador(id) {
  return profesionales.find((p) => p.id === id);
}

// ===== NAVIGATION =====
document.addEventListener("DOMContentLoaded", () => {
  // Highlight active nav link
  const currentPage = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a").forEach((link) => {
    const href = link.getAttribute("href");
    if (href === currentPage || (currentPage === "" && href === "index.html")) {
      link.classList.add("active");
    }
  });

  // Mobile menu toggle
  const menuToggle = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");
  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      navLinks.classList.toggle("open");
      menuToggle.classList.toggle("open");
    });

    // Close menu on link click
    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        menuToggle.classList.remove("open");
      });
    });
  }

  // Intersection Observer for animations
  const observerOptions = { threshold: 0.1, rootMargin: "0px 0px -50px 0px" };
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("animate-in");
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  document.querySelectorAll(".animate-on-scroll").forEach((el) => {
    observer.observe(el);
  });
});

// ===== RENDER: PROFESIONALES DESTACADOS =====
function renderProfesionales(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = profesionales
    .map((prof, i) => {
      const membresia = membresias.find((m) => m.id === prof.membresiaId);
      const isPremium = membresia && membresia.nombre === "Premium";

      return `
      <div class="professional-card animate-on-scroll animate-delay-${(i % 3) + 1}">
        <div class="card-img">
          <div class="placeholder-img">👤</div>
          ${isPremium ? '<span class="badge-premium">Premium</span>' : ""}
        </div>
        <div class="card-body">
          <div class="card-header-row">
            <h3>${prof.nombre} ${prof.apPaterno}</h3>
            ${prof.verificado ? '<span class="verified-badge">✓</span>' : ""}
          </div>
          <p class="card-role">${prof.rol}</p>
          <p class="card-location">📍 ${prof.ciudad}, ${prof.comuna}</p>
          <div class="card-footer-row">
            <div class="card-rating">
              <span class="star">★</span>
              <span class="value">${prof.rating}</span>
              <span class="count">(${prof.reviews})</span>
            </div>
            <span class="card-price">${formatPrice(prof.precio)}</span>
          </div>
          <a href="mi-perfil.html?id=${prof.id}" class="btn btn-secondary btn-block btn-sm">Ver Perfil</a>
        </div>
      </div>
    `;
    })
    .join("");
}

// ===== RENDER: CATEGORÍAS (HOME — 6 items) =====
function renderCategoriasHome(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const topCats = categorias.slice(0, 6);
  container.innerHTML = topCats
    .map(
      (cat, i) => `
    <a href="servicios.html?categoria=${cat.id}" class="category-card animate-on-scroll animate-delay-${(i % 3) + 1}">
      <div class="cat-icon">${cat.icono}</div>
      <h4>${cat.nombre}</h4>
      <p class="cat-count">${cat.servicios} servicios</p>
    </a>
  `,
    )
    .join("");
}

// ===== RENDER: ALL CATEGORÍAS (Categories page) =====
function renderAllCategorias(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = categorias
    .map(
      (cat, i) => `
    <a href="servicios.html?categoria=${cat.id}" class="category-card-horizontal animate-on-scroll animate-delay-${(i % 4) + 1}">
      <div class="cat-icon">${cat.icono}</div>
      <div class="cat-content">
        <h4>${cat.nombre}</h4>
        <p class="cat-desc">${cat.descripcion}</p>
        <p class="cat-count">${cat.servicios} servicios disponibles</p>
      </div>
      <div class="cat-arrow">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>
        </svg>
      </div>
    </a>
  `,
    )
    .join("");
}

// ===== RENDER: SERVICIOS =====
function renderServicios(containerId, catId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  let filteredServicios = catId
    ? servicios.filter((s) => s.categoriaId === parseInt(catId))
    : servicios;

  if (filteredServicios.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px;">
        <p style="font-size: 1.2rem; color: var(--text-secondary);">No se encontraron servicios en esta categoría.</p>
        <a href="categorias.html" class="btn btn-primary" style="margin-top: 20px;">Ver Otras Categorías</a>
      </div>
    `;
    return;
  }

  container.innerHTML = filteredServicios
    .map((serv, i) => {
      const trabajador = getTrabajador(serv.trabajadorId);
      const trabajadorNombre = trabajador
        ? `${trabajador.nombre} ${trabajador.apPaterno}`
        : "Profesional";
      const ubicacion = trabajador
        ? `${trabajador.ciudad}, ${trabajador.comuna}`
        : "Chile";

      return `
      <div class="service-card-new animate-on-scroll animate-delay-${(i % 3) + 1}">
        <div class="service-img-new">
          <div class="service-img-placeholder"></div>
        </div>
        <div class="service-body-new">
          <div class="service-header-row">
            <span class="service-category-badge">${getCategoriaNombre(serv.categoriaId)}</span>
            <span class="service-rating-new">★ ${serv.rating} <span class="rating-count">(${serv.reviews})</span></span>
          </div>
          <h3>${serv.nombre}</h3>
          <p class="service-desc">${serv.descripcion}</p>
          <div class="service-meta">
            <span class="service-worker-new">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
              ${trabajadorNombre}
            </span>
            <span class="service-location">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
              ${ubicacion}
            </span>
          </div>
          <div class="service-footer-new">
            <div class="service-price-new">
              <span class="price-value">${formatPrice(serv.precioMin)}</span>
              <span class="price-type">${serv.tipoPrecio}</span>
            </div>
            <button class="btn btn-primary btn-sm" onclick="showToast('📞 Contactando con ${trabajadorNombre}...')">Contactar</button>
          </div>
        </div>
      </div>
    `;
    })
    .join("");
}

// ===== RENDER: SERVICIOS DESTACADOS =====
function renderServiciosDestacados(containerId, catId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  let filtered = catId
    ? servicios.filter((s) => s.categoriaId === parseInt(catId))
    : servicios;

  // Top 3 rated
  const destacados = [...filtered]
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 3);

  container.innerHTML = destacados
    .map((serv, i) => {
      const trabajador = getTrabajador(serv.trabajadorId);
      const trabajadorNombre = trabajador
        ? `${trabajador.nombre} ${trabajador.apPaterno}`
        : "Profesional";
      const ubicacion = trabajador
        ? `${trabajador.ciudad}, ${trabajador.comuna}`
        : "Chile";

      return `
      <div class="service-card-new animate-on-scroll animate-delay-${i + 1}">
        <div class="service-img-new">
          <div class="service-img-placeholder"></div>
          <span class="badge-destacado">Destacado</span>
        </div>
        <div class="service-body-new">
          <div class="service-header-row">
            <span class="service-category-badge">${getCategoriaNombre(serv.categoriaId)}</span>
            <span class="service-rating-new">★ ${serv.rating} <span class="rating-count">(${serv.reviews})</span></span>
          </div>
          <h3>${serv.nombre}</h3>
          <p class="service-desc">${serv.descripcion}</p>
          <div class="service-meta">
            <span class="service-worker-new">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
              ${trabajadorNombre}
            </span>
            <span class="service-location">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
              ${ubicacion}
            </span>
          </div>
          <div class="service-footer-new">
            <div class="service-price-new">
              <span class="price-value">${formatPrice(serv.precioMin)}</span>
              <span class="price-type">${serv.tipoPrecio}</span>
            </div>
            <button class="btn btn-primary btn-sm" onclick="showToast('📞 Contactando con ${trabajadorNombre}...')">Contactar</button>
          </div>
        </div>
      </div>
    `;
    })
    .join("");
}

// ===== RENDER: PERFIL =====
function renderPerfil() {
  const profileSection = document.getElementById("profile-content");
  if (!profileSection) return;

  const params = new URLSearchParams(window.location.search);
  const profId = params.get("id")
    ? parseInt(params.get("id"))
    : currentUser.trabajadorId;

  const prof = profesionales.find((p) => p.id === profId);
  if (!prof) return;

  const perfil =
    perfiles.find((p) => p.trabajadorId === prof.id) || perfiles[0];
  const certs = certificaciones.filter((c) => c.trabajadorId === prof.id);
  const userServicios = servicios.filter((s) => s.trabajadorId === prof.id);

  // Update profile type toggle visibility
  const toggleContainer = document.getElementById("profile-toggle");
  if (toggleContainer && profId === currentUser.trabajadorId) {
    toggleContainer.style.display = "flex";
  }

  profileSection.innerHTML = `
    <div class="profile-layout-new">
      <div class="profile-main-new">
        <!-- Profile Header Card -->
        <div class="profile-card">
          <div class="profile-header-new">
            <div class="profile-avatar-new"></div>
            <div class="profile-header-info">
              <h1>${prof.nombre} ${prof.apPaterno}</h1>
              <span class="profile-type-badge">Trabajador</span>
              <div class="profile-location">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                ${prof.ciudad}, ${prof.comuna}
              </div>
              <div class="profile-member-since">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                Miembro desde Enero 2024
              </div>
            </div>
          </div>
          <div class="profile-footer-row">
            ${prof.verificado ? '<span class="verified-badge-lg"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg></span>' : ''}
            <span class="profile-rating">
              <span class="star">★</span> ${prof.rating} <span class="reviews-count">(${prof.reviews} reseñas)</span>
            </span>
          </div>
        </div>

        <!-- About Me Card -->
        <div class="profile-card">
          <h3 class="card-title">Sobre mí</h3>
          <p class="card-text">${perfil.descripcion}</p>
        </div>

        <!-- Contact Card -->
        <div class="profile-card">
          <h3 class="card-title">Contacto</h3>
          <div class="contact-list">
            <div class="contact-item">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
              ${perfil.contacto}
            </div>
            <div class="contact-item">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
              ${perfil.telefono}
            </div>
            <div class="contact-item">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
              ${perfil.telefono}
            </div>
          </div>
        </div>

        <!-- Experience Card -->
        <div class="profile-card">
          <h3 class="card-title">Experiencia</h3>
          <ul class="experience-list">
            ${certs.map(cert => `
              <li>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
                ${cert.nombre} (${cert.entidad})
              </li>
            `).join('')}
            <li>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
              ${perfil.experiencia} de experiencia en ${getCategoriaNombre(prof.categoriaId).toLowerCase()}
            </li>
            <li>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
              Más de ${prof.reviews} clientes satisfechos
            </li>
          </ul>
        </div>
      </div>

      <!-- Sidebar -->
      <aside class="profile-sidebar">
        <div class="profile-card">
          <h3 class="card-title">CV y Certificaciones</h3>
          <div class="sidebar-buttons">
            <button class="sidebar-btn" onclick="showToast('📄 Descargando Curriculum Vitae...')">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
              Curriculum Vitae
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="download-icon"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            </button>
            <button class="sidebar-btn" onclick="showToast('📜 Descargando Certificaciones...')">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg>
              Certificaciones
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="download-icon"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            </button>
            <button class="sidebar-btn btn-upload" onclick="showToast('📤 Función de subir documentos próximamente...')">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
              Subir Documentos
            </button>
          </div>
        </div>

        <div class="profile-card">
          <h3 class="card-title">Acciones Rápidas</h3>
          <div class="quick-actions">
            <button class="quick-action-btn" onclick="showToast('⚙️ Abriendo configuración...')">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
              Configuración
            </button>
            <button class="quick-action-btn" onclick="showToast('🔔 Abriendo notificaciones...')">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
              Notificaciones
            </button>
            <button class="quick-action-btn" onclick="showToast('❓ Abriendo ayuda...')">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
              Ayuda
            </button>
          </div>
        </div>
      </aside>
    </div>

    <!-- Published Services Section -->
    <div class="published-services-section">
      <h2 class="section-title-left">Servicios Publicados</h2>
      <div class="services-list" id="profile-services"></div>
    </div>
  `;

  // Render profile services
  const servContainer = document.getElementById("profile-services");
  if (servContainer) {
    servContainer.innerHTML = userServicios
      .map(
        (serv) => `
      <div class="service-card-horizontal">
        <div class="service-img-horizontal"></div>
        <div class="service-content-horizontal">
          <div class="service-header-horizontal">
            <div>
              <h3>${serv.nombre}</h3>
              <span class="service-category-badge">${getCategoriaNombre(serv.categoriaId)}</span>
            </div>
            <div class="service-price-horizontal">
              <span class="price-value">${formatPrice(serv.precioMin)}</span>
              <span class="price-type">${serv.tipoPrecio}</span>
            </div>
          </div>
          <p class="service-desc-horizontal">${serv.descripcion}</p>
          <div class="service-actions">
            <button class="btn btn-primary btn-sm" onclick="showToast('✏️ Editando servicio...')">Editar</button>
            <button class="btn btn-outline-danger btn-sm" onclick="showToast('🗑️ Servicio eliminado')">Eliminar</button>
          </div>
        </div>
      </div>
    `,
      )
      .join("");

    if (userServicios.length === 0) {
      servContainer.innerHTML =
        '<p style="color: var(--text-muted); text-align: center; padding: 40px;">No hay servicios publicados aún.</p>';
    }
  }
}

// ===== RENDER: PERFIL CLIENTE =====
function renderPerfilCliente() {
  const profileSection = document.getElementById("profile-content");
  if (!profileSection) return;

  profileSection.innerHTML = `
    <div class="profile-header">
      <div class="profile-avatar">👤</div>
      <div class="profile-info">
        <h1>${currentUser.nombre} ${currentUser.apPaterno}</h1>
        <span class="profile-type-badge" style="background: rgba(245, 158, 11, 0.15); color: #f59e0b;">Cliente</span>
        <p class="profile-desc">Buscando profesionales calificados para distintos servicios. Interesado en encontrar las mejores opciones de calidad y precio.</p>
        <div class="profile-meta">
          <div class="profile-meta-item"><span class="meta-icon">📧</span> cliente@email.com</div>
          <div class="profile-meta-item"><span class="meta-icon">📍</span> Santiago, Las Condes</div>
        </div>
      </div>
    </div>

    <div class="profile-layout" style="grid-template-columns: 1fr;">
      <div class="profile-main">
        <div class="published-services">
          <h2 class="section-title">Servicios Guardados</h2>
          <div class="services-grid" id="profile-services-client"></div>
        </div>
      </div>
    </div>
  `;

  // Show some saved services
  const servContainer = document.getElementById("profile-services-client");
  if (servContainer) {
    const saved = servicios.slice(0, 3);
    servContainer.innerHTML = saved
      .map((serv) => {
        const trabajador = getTrabajador(serv.trabajadorId);
        const trabajadorNombre = trabajador
          ? `${trabajador.nombre} ${trabajador.apPaterno}`
          : "Profesional";
        return `
        <div class="service-card">
          <div class="service-img">🛠️</div>
          <div class="service-body">
            <span class="service-category-badge">${getCategoriaNombre(serv.categoriaId)}</span>
            <h3>${serv.nombre}</h3>
            <p class="service-worker">por ${trabajadorNombre}</p>
            <div class="service-bottom">
              <span class="service-price">${formatPrice(serv.precioMin)}</span>
              <span class="service-rating">★ ${serv.rating}</span>
            </div>
          </div>
        </div>
      `;
      })
      .join("");
  }
}

// ===== PROFILE TOGGLE =====
function toggleProfileType(type) {
  currentUser.tipo = type;

  document.querySelectorAll(".profile-toggle button").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.type === type);
  });

  if (type === "trabajador") {
    renderPerfil();
  } else {
    renderPerfilCliente();
  }

  // Re-show toggle
  const toggleContainer = document.getElementById("profile-toggle");
  if (toggleContainer) toggleContainer.style.display = "flex";
}

// ===== PUBLISH FORM HANDLING =====
function initPublishForm() {
  const form = document.getElementById("publish-form");
  if (!form) return;

  // Populate categories
  const catSelect = form.querySelector("#service-category");
  if (catSelect) {
    categorias.forEach((cat) => {
      const option = document.createElement("option");
      option.value = cat.id;
      option.textContent = cat.nombre;
      catSelect.appendChild(option);
    });
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const titulo = form.querySelector("#service-title").value.trim();
    const descripcion = form.querySelector("#service-desc").value.trim();
    const categoria = form.querySelector("#service-category").value;
    const precio = form.querySelector("#service-price").value.trim();
    const nombre = form.querySelector("#service-name").value.trim();

    if (!titulo || !descripcion || !categoria || !precio || !nombre) {
      showToast("⚠️ Por favor completa todos los campos requeridos.");
      return;
    }

    // Add to mock data
    const newService = {
      id: servicios.length + 1,
      nombre: titulo,
      descripcion: descripcion,
      categoriaId: parseInt(categoria),
      trabajadorId: currentUser.trabajadorId,
      precioMin: parseInt(precio),
      precioMax: parseInt(precio),
      tipoPrecio: "por servicio",
      moneda: "CLP",
      estado: "activo",
      rating: 0,
      reviews: 0,
    };

    servicios.push(newService);
    showToast("✅ ¡Servicio publicado exitosamente!");
    form.reset();
  });
}

// ===== CANCEL FORM =====
function cancelForm() {
  if (
    confirm(
      "¿Estás seguro de que deseas cancelar? Se perderán los datos ingresados.",
    )
  ) {
    window.location.href = "index.html";
  }
}

// ===== TOAST NOTIFICATION =====
function showToast(message) {
  let toast = document.querySelector(".toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

// ===== URL PARAMS =====
function getUrlParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}
