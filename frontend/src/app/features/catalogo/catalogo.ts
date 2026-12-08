import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Params, Router, RouterLink } from '@angular/router';
import { catchError, map, of, Subject, switchMap, tap } from 'rxjs';
import { FiltrosServicio, PageResponse, ServicioResumen } from '../../core/models';
import { CatalogoService } from '../../core/services/catalogo.service';
import { ServicioService } from '../../core/services/servicio.service';
import { ServicioCard } from '../../shared/servicio-card';

const TAMANO_PAGINA = 9;

@Component({
  selector: 'app-catalogo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, ServicioCard],
  template: `
    <section class="page">
      <div class="container">
        <div class="breadcrumb">
          <a routerLink="/">Inicio</a>
          <span>/</span>
          <span>Servicios</span>
        </div>

        <div class="catalogo-encabezado">
          <div>
            <h1>{{ tituloResultado() }}</h1>
            <p class="texto-suave">{{ totalTexto() }}</p>
          </div>
          <a routerLink="/categorias" class="btn btn-secondary btn-sm">Ver categorías</a>
        </div>

        <div class="filtros-panel">
          <div class="form-group filtro-texto">
            <label for="q">Buscar</label>
            <input
              id="q"
              class="form-control"
              [value]="texto()"
              (input)="texto.set($any($event.target).value)"
              (keyup.enter)="aplicar()"
              placeholder="Ej: desarrollo web, gasfitería…"
            />
          </div>

          <div class="form-group">
            <label for="categoria">Categoría</label>
            <select
              id="categoria"
              class="form-control"
              [value]="categoriaSeleccionada()"
              (change)="categoriaSeleccionada.set($any($event.target).value)"
            >
              <option value="">Todas</option>
              @for (categoria of categorias(); track categoria.id) {
                <option [value]="categoria.slug">{{ categoria.nombre }}</option>
              }
            </select>
          </div>

          <div class="form-group">
            <label for="comuna">Comuna</label>
            <select
              id="comuna"
              class="form-control"
              [value]="comunaSeleccionada() ?? ''"
              (change)="cambiarComuna($event)"
            >
              <option value="">Todas</option>
              @for (comuna of comunas(); track comuna.id) {
                <option [value]="comuna.id">{{ comuna.nombre }}</option>
              }
            </select>
          </div>

          <div class="filtros-acciones">
            <button type="button" class="btn btn-primary" (click)="aplicar()">Buscar</button>
            @if (hayFiltros()) {
              <button type="button" class="btn btn-secondary" (click)="limpiar()">Limpiar</button>
            }
          </div>
        </div>

        @if (cargando()) {
          <div class="loading-center"><span class="spinner"></span></div>
        } @else if (fallo()) {
          <div class="empty-state">
            <h3>No pudimos cargar los servicios</h3>
            <p>Revisa tu conexión e inténtalo de nuevo.</p>
            <button type="button" class="btn btn-primary" (click)="recargar()">Reintentar</button>
          </div>
        } @else if (resultado(); as pagina) {
          @if (pagina.content.length === 0) {
            <div class="empty-state">
              <h3>No encontramos servicios con esos filtros</h3>
              <p>Prueba con otra comuna, categoría o palabra clave.</p>
              <button type="button" class="btn btn-secondary" (click)="limpiar()">Limpiar filtros</button>
            </div>
          } @else {
            <div class="services-grid">
              @for (servicio of pagina.content; track servicio.id) {
                <app-servicio-card [servicio]="servicio" />
              }
            </div>

            @if (pagina.totalPages > 1) {
              <nav class="pagination" aria-label="Paginación">
                <button
                  type="button"
                  class="btn btn-sm btn-secondary"
                  [disabled]="pagina.page === 0"
                  (click)="cambiarPagina(pagina.page - 1)"
                >
                  Anterior
                </button>
                <span>Página {{ pagina.page + 1 }} de {{ pagina.totalPages }}</span>
                <button
                  type="button"
                  class="btn btn-sm btn-secondary"
                  [disabled]="pagina.page + 1 >= pagina.totalPages"
                  (click)="cambiarPagina(pagina.page + 1)"
                >
                  Siguiente
                </button>
              </nav>
            }
          }
        }
      </div>
    </section>
  `,
})
export class CatalogoPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly catalogo = inject(CatalogoService);
  private readonly servicioService = inject(ServicioService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly peticiones = new Subject<FiltrosServicio>();

  readonly categorias = this.catalogo.categorias;
  readonly comunas = this.catalogo.comunas;
  readonly resultado = signal<PageResponse<ServicioResumen> | null>(null);
  readonly cargando = signal(true);
  readonly fallo = signal(false);

  readonly texto = signal('');
  readonly categoriaSeleccionada = signal('');
  readonly comunaSeleccionada = signal<number | null>(null);

  readonly hayFiltros = computed(
    () => this.texto().trim().length > 0 || this.categoriaSeleccionada().length > 0 || this.comunaSeleccionada() !== null,
  );

  readonly tituloResultado = computed(() => {
    const categoria = this.categorias().find((c) => c.slug === this.categoriaSeleccionada());
    return categoria ? categoria.nombre : 'Todos los servicios';
  });

  readonly totalTexto = computed(() => {
    const pagina = this.resultado();
    if (!pagina) {
      return '';
    }
    return pagina.totalElements === 1
      ? '1 servicio encontrado'
      : `${pagina.totalElements} servicios encontrados`;
  });

  constructor() {
    this.peticiones
      .pipe(
        tap(() => {
          this.cargando.set(true);
          this.fallo.set(false);
        }),
        switchMap((filtros) =>
          this.servicioService.buscar(filtros).pipe(
            map((pagina) => ({ ok: true as const, pagina })),
            catchError(() => of({ ok: false as const, pagina: null })),
          ),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((respuesta) => {
        this.cargando.set(false);
        if (respuesta.ok) {
          this.resultado.set(respuesta.pagina);
        } else {
          this.fallo.set(true);
        }
      });

    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const categoria = params.get('categoria') ?? '';
      const comunaRaw = params.get('comuna');
      const comuna = comunaRaw ? Number(comunaRaw) : null;
      const q = params.get('q') ?? '';
      const page = Number(params.get('page') ?? '0') || 0;

      this.texto.set(q);
      this.categoriaSeleccionada.set(categoria);
      this.comunaSeleccionada.set(comuna !== null && Number.isFinite(comuna) ? comuna : null);

      this.peticiones.next({
        categoria: categoria || undefined,
        comuna: comuna ?? undefined,
        q: q || undefined,
        page,
        size: TAMANO_PAGINA,
      });
    });
  }

  ngOnInit(): void {
    this.catalogo.cargarCategorias().subscribe({ error: () => undefined });
    this.catalogo.cargarComunas().subscribe({ error: () => undefined });
  }

  cambiarComuna(evento: Event): void {
    const valor = (evento.target as HTMLSelectElement).value;
    this.comunaSeleccionada.set(valor ? Number(valor) : null);
  }

  aplicar(): void {
    this.router.navigate(['/servicios'], { queryParams: this.queryParams(0) });
  }

  limpiar(): void {
    this.texto.set('');
    this.categoriaSeleccionada.set('');
    this.comunaSeleccionada.set(null);
    this.router.navigate(['/servicios']);
  }

  cambiarPagina(pagina: number): void {
    this.router.navigate(['/servicios'], { queryParams: this.queryParams(pagina) });
  }

  recargar(): void {
    this.peticiones.next({
      categoria: this.categoriaSeleccionada() || undefined,
      comuna: this.comunaSeleccionada() ?? undefined,
      q: this.texto().trim() || undefined,
      page: this.resultado()?.page ?? 0,
      size: TAMANO_PAGINA,
    });
  }

  private queryParams(pagina: number): Params {
    const params: Params = {};
    if (this.texto().trim()) {
      params['q'] = this.texto().trim();
    }
    if (this.categoriaSeleccionada()) {
      params['categoria'] = this.categoriaSeleccionada();
    }
    if (this.comunaSeleccionada() !== null) {
      params['comuna'] = this.comunaSeleccionada();
    }
    if (pagina > 0) {
      params['page'] = pagina;
    }
    return params;
  }
}
