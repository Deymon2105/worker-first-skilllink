import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Categoria, ServicioResumen } from '../../core/models';
import { CatalogoService } from '../../core/services/catalogo.service';
import { ServicioService } from '../../core/services/servicio.service';
import { IconoCategoria } from '../../shared/icono-categoria';
import { ServicioCard } from '../../shared/servicio-card';

@Component({
  selector: 'app-home',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, IconoCategoria, ServicioCard],
  template: `
    <section class="hero">
      <div class="hero-content animate-in">
        <p class="hero-eyebrow">Talento local, contacto directo</p>
        <h1>Conecta tu talento con <span class="accent">oportunidades reales</span></h1>
        <p class="subtitle">
          SkillLink une a profesionales y trabajadores independientes con quienes
          necesitan sus servicios en Chile. Sin intermediarios, con contacto directo
          y consentido.
        </p>
        <div class="hero-buttons">
          <a routerLink="/servicios" class="btn btn-primary btn-lg">Explorar servicios</a>
          <a routerLink="/registro" class="btn btn-secondary btn-lg">Ofrecer mis servicios</a>
        </div>
      </div>
    </section>

    <section class="section problem-section">
      <div class="container problem-content">
        <h2 class="section-title">
          Buscar un profesional no debería ser un <span class="accent">dolor de cabeza</span>
        </h2>
        <p>
          Publicar en redes sociales y esperar respuestas es lento y poco confiable.
          SkillLink organiza la oferta por categoría y comuna, muestra perfiles con
          experiencia y certificaciones, y protege tus datos: tu contacto solo se
          comparte cuando aceptas la solicitud.
        </p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <h2 class="section-title">¿Cómo funciona?</h2>
        <div class="solution-grid">
          <article class="solution-card">
            <div class="card-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </div>
            <h3>Crea tu perfil</h3>
            <p>
              Elige tu username público, describe tu experiencia y define en qué
              comunas trabajas. Tu correo y teléfono no se muestran.
            </p>
          </article>

          <article class="solution-card">
            <div class="card-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </div>
            <h3>Encuentra lo que necesitas</h3>
            <p>
              Filtra por categoría, comuna o texto. Cada servicio muestra un rango
              de precios y el perfil del profesional que lo ofrece.
            </p>
          </article>

          <article class="solution-card">
            <div class="card-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
              </svg>
            </div>
            <h3>Contacta con confianza</h3>
            <p>
              Envía una solicitud con tu mensaje. Solo cuando el profesional la
              acepta, ambas partes reciben los datos de contacto.
            </p>
          </article>
        </div>
      </div>
    </section>

    <section class="section problem-section">
      <div class="container">
        <h2 class="section-title">Explora por categoría</h2>
        <div class="categories-grid">
          @for (categoria of categorias(); track categoria.id) {
            <a
              class="category-card"
              [routerLink]="['/servicios']"
              [queryParams]="{ categoria: categoria.slug }"
            >
              <div class="cat-icon">
                <app-icono-categoria [slug]="categoria.slug" />
              </div>
              <h4>{{ categoria.nombre }}</h4>
              <span class="cat-count">Ver servicios</span>
            </a>
          }
        </div>
        <div class="btn-center">
          <a routerLink="/categorias" class="btn btn-outline">Ver todas las categorías</a>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <h2 class="section-title">Servicios recientes</h2>

        @if (cargando()) {
          <div class="loading-center">
            <span class="spinner"></span>
          </div>
        } @else if (destacados().length === 0) {
          <div class="empty-state">
            <h3>Todavía no hay servicios publicados</h3>
            <p>Si ofreces un servicio, crea tu perfil y publícalo.</p>
            <a routerLink="/registro" class="btn btn-primary">Empezar ahora</a>
          </div>
        } @else {
          <div class="services-grid">
            @for (servicio of destacados(); track servicio.id) {
              <app-servicio-card [servicio]="servicio" />
            }
          </div>
          <div class="btn-center">
            <a routerLink="/servicios" class="btn btn-outline">Ver todos los servicios</a>
          </div>
        }
      </div>
    </section>

    <section class="cta-section">
      <h2>¿Ofreces un servicio?</h2>
      <p>Publica tu perfil, define tus precios y recibe solicitudes de clientes reales.</p>
      <a routerLink="/registro" class="btn btn-lg">Crear mi cuenta gratis</a>
    </section>
  `,
})
export class HomePage implements OnInit {
  private readonly catalogo = inject(CatalogoService);
  private readonly servicioService = inject(ServicioService);

  readonly categorias = signal<Categoria[]>([]);
  readonly destacados = signal<ServicioResumen[]>([]);
  readonly cargando = signal(true);

  ngOnInit(): void {
    this.catalogo.cargarCategorias().subscribe({
      next: (categorias) => this.categorias.set(categorias),
      error: () => this.categorias.set([]),
    });

    this.servicioService
      .buscar({ size: 6 })
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: (pagina) => this.destacados.set(pagina.content),
        error: () => this.destacados.set([]),
      });
  }
}
