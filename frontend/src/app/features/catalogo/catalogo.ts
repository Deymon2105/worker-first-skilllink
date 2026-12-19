import { afterNextRender, ChangeDetectionStrategy, Component, computed, DestroyRef, inject, Injector, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Params, Router, RouterLink } from '@angular/router';
import { catchError, map, of, Subject, switchMap, tap } from 'rxjs';
import { FiltrosServicio, PageResponse, ServicioResumen } from '../../core/models';
import { CatalogoService } from '../../core/services/catalogo.service';
import { ServicioService } from '../../core/services/servicio.service';
import { ServicioCard } from '../../shared/servicio-card';

const TAMANO_PAGINA = 9;

interface FiltrosAplicados {
  q: string;
  categoria: string;
  comuna: number | null;
}

const SIN_FILTROS: FiltrosAplicados = { q: '', categoria: '', comuna: null };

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

        <p class="catalogo-ayuda">
          Busca servicios por categoría y comuna de cobertura en la Región Metropolitana.
        </p>
        <p class="catalogo-ayuda catalogo-ayuda-nota">
          Las tarifas son estimadas y se acuerdan con el profesional; el contacto se comparte solo si la persona acepta.
        </p>

        <div class="filtros-panel">
          <div class="form-group filtro-texto">
            <label for="q">Qué necesitas</label>
            <input
              id="q"
              class="form-control"
              [value]="texto()"
              (input)="texto.set($any($event.target).value)"
              (blur)="normalizarTexto()"
              (keyup.enter)="aplicar()"
              placeholder="Ej: gasfitería, clases, diseño web"
            />
          </div>

          <button
            type="button"
            class="btn btn-secondary filtros-toggle"
            aria-controls="filtros-avanzados"
            [attr.aria-expanded]="filtrosAbiertos()"
            (click)="filtrosAbiertos.set(!filtrosAbiertos())"
          >
            Filtros
            @if (filtrosActivosCount() > 0) {
              ({{ filtrosActivosCount() }})
            }
          </button>

          <div id="filtros-avanzados" class="filtros-avanzados" [class.abierto]="filtrosAbiertos()">
            <div class="form-group">
              <label for="categoria">Categoría</label>
              <select
                id="categoria"
                class="form-control"
                (change)="seleccionarCategoria($event)"
              >
                <option value="" [selected]="categoriaSeleccionada() === ''">Todas las categorías</option>
                @for (categoria of categorias(); track categoria.id) {
                  <option [value]="categoria.slug" [selected]="categoria.slug === categoriaSeleccionada()">{{ categoria.nombre }}</option>
                }
              </select>
              @if (errorCategorias()) {
                <p class="form-error" role="alert">
                  No pudimos cargar las categorías.
                  <button type="button" class="link-btn" (click)="reintentarCategorias()">Reintentar</button>
                </p>
              }
            </div>

            <div class="form-group">
              <label for="comuna">Comuna</label>
              <select
                id="comuna"
                class="form-control"
                (change)="seleccionarComuna($event)"
                aria-describedby="comuna-ayuda"
              >
                <option value="" [selected]="comunaSeleccionada() === null">Todas las comunas</option>
                @for (comuna of comunas(); track comuna.id) {
                  <option [value]="comuna.id" [selected]="comuna.id === comunaSeleccionada()">{{ comuna.nombre }}</option>
                }
              </select>
              @if (errorComunas()) {
                <p class="form-error" role="alert">
                  No pudimos cargar las comunas.
                  <button type="button" class="link-btn" (click)="reintentarComunas()">Reintentar</button>
                </p>
              }
              <p id="comuna-ayuda" class="form-ayuda">La comuna corresponde a la cobertura del servicio.</p>
            </div>
          </div>

          <div class="filtros-acciones">
            <button
              type="button"
              class="btn btn-primary"
              [disabled]="!hayCambiosPendientes()"
              (click)="aplicar()"
            >
              Buscar
            </button>
            @if (hayFiltros() || hayCambiosPendientes()) {
              <button type="button" class="btn btn-secondary" (click)="limpiar()">Limpiar todo</button>
            }
          </div>
        </div>

        @if (hayCambiosPendientes()) {
          <p class="filtros-pendientes" role="status">Tienes cambios sin aplicar. Pulsa Buscar para actualizar los resultados.</p>
        }

        @if (hayFiltros()) {
          <div class="filtros-activos" aria-label="Filtros activos">
            <span class="filtros-activos-label">Filtros activos:</span>
            @if (aplicados().q) {
              <button type="button" class="chip-removible" (click)="quitarTexto()">
                Búsqueda: {{ aplicados().q }} <span aria-hidden="true">×</span><span class="sr-only">Quitar búsqueda</span>
              </button>
            }
            @if (aplicados().categoria) {
              <button type="button" class="chip-removible" (click)="quitarCategoria()">
                Categoría: {{ nombreCategoriaAplicada() }} <span aria-hidden="true">×</span><span class="sr-only">Quitar categoría</span>
              </button>
            }
            @if (aplicados().comuna !== null) {
              <button type="button" class="chip-removible" (click)="quitarComuna()">
                Comuna: {{ nombreComunaAplicada() }} <span aria-hidden="true">×</span><span class="sr-only">Quitar comuna</span>
              </button>
            }
          </div>
        }

        <p class="sr-only" aria-live="polite">{{ anuncio() }}</p>
        <p class="sr-only" aria-live="polite">{{ totalTexto() }}</p>

        @if (fallo()) {
          <div id="estado-error" class="empty-state" role="alert" tabindex="-1">
            <h3>No pudimos cargar los servicios</h3>
            <p>No se pudo completar la petición. Intenta de nuevo en unos segundos.</p>
            <div class="estado-acciones">
              <button type="button" class="btn btn-primary" (click)="recargar()">Reintentar</button>
              @if (hayFiltros()) {
                <button type="button" class="btn btn-secondary" (click)="limpiar()">Limpiar filtros</button>
              }
            </div>
          </div>
        } @else if (resultado(); as pagina) {
          <div
            id="resultados"
            class="resultados"
            role="region"
            aria-label="Resultados"
            tabindex="-1"
            [class.cargando]="cargando()"
            [attr.aria-busy]="cargando()"
            [attr.inert]="cargando() ? '' : null"
          >
            @if (pagina.content.length === 0) {
              <div class="empty-state">
                @if (hayFiltros()) {
                  <h3>No encontramos servicios con esos filtros</h3>
                  <p>Prueba quitando un filtro o buscando otra comuna de cobertura.</p>
                  <div class="estado-acciones">
                    @if (aplicados().comuna !== null) {
                      <button type="button" class="btn btn-secondary" (click)="quitarComuna()">Quitar comuna</button>
                    }
                    @if (aplicados().categoria) {
                      <button type="button" class="btn btn-secondary" (click)="quitarCategoria()">Quitar categoría</button>
                    }
                    @if (aplicados().q) {
                      <button type="button" class="btn btn-secondary" (click)="quitarTexto()">Quitar búsqueda</button>
                    }
                    <button type="button" class="btn btn-primary" (click)="limpiar()">Ver todos los servicios</button>
                  </div>
                } @else {
                  <h3>Aún no hay servicios publicados</h3>
                  <p>Cuando alguien publique un servicio, aparecerá aquí.</p>
                }
              </div>
            } @else {
              <div class="services-grid">
                @for (servicio of pagina.content; track servicio.id) {
                  <app-servicio-card [servicio]="servicio" [comunaFiltrada]="aplicados().comuna" />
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
          </div>

          @if (cargando()) {
            <div class="loading-inline" role="status" aria-live="polite">
              <span class="spinner spinner-sm" aria-hidden="true"></span>
              <span>Actualizando servicios…</span>
            </div>
          }
        } @else if (cargando()) {
          <div class="loading-center" role="status" aria-live="polite">
            <span class="spinner" aria-hidden="true"></span>
            <p>Cargando servicios…</p>
          </div>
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
  private readonly injector = inject(Injector);
  private readonly peticiones = new Subject<FiltrosServicio>();

  readonly categorias = this.catalogo.categorias;
  readonly comunas = this.catalogo.comunas;
  readonly resultado = signal<PageResponse<ServicioResumen> | null>(null);
  readonly cargando = signal(true);
  readonly fallo = signal(false);
  readonly filtrosAbiertos = signal(false);
  readonly errorCategorias = signal(false);
  readonly errorComunas = signal(false);
  readonly anuncio = signal('');

  /** Filtros que están aplicados en la URL y en los resultados visibles. */
  readonly aplicados = signal<FiltrosAplicados>(SIN_FILTROS);

  /** Borradores de los controles (se confirman al pulsar Buscar). */
  readonly texto = signal('');
  readonly categoriaSeleccionada = signal('');
  readonly comunaSeleccionada = signal<number | null>(null);

  readonly hayFiltros = computed(() => {
    const f = this.aplicados();
    return f.q.length > 0 || f.categoria.length > 0 || f.comuna !== null;
  });

  readonly filtrosActivosCount = computed(() => {
    const f = this.aplicados();
    return (f.q ? 1 : 0) + (f.categoria ? 1 : 0) + (f.comuna !== null ? 1 : 0);
  });

  readonly hayCambiosPendientes = computed(() => {
    const f = this.aplicados();
    return (
      this.texto().trim() !== f.q ||
      this.categoriaSeleccionada() !== f.categoria ||
      this.comunaSeleccionada() !== f.comuna
    );
  });

  readonly nombreCategoriaAplicada = computed(() => {
    const slug = this.aplicados().categoria;
    const categoria = this.categorias().find((c) => c.slug === slug);
    return categoria?.nombre ?? slug;
  });

  readonly nombreComunaAplicada = computed(() => {
    const id = this.aplicados().comuna;
    if (id === null) {
      return '';
    }
    const comuna = this.comunas().find((c) => c.id === id);
    return comuna?.nombre ?? `Comuna ${id}`;
  });

  readonly tituloResultado = computed(() => {
    const slug = this.aplicados().categoria;
    const categoria = this.categorias().find((c) => c.slug === slug);
    return categoria ? categoria.nombre : 'Servicios disponibles';
  });

  readonly totalTexto = computed(() => {
    const pagina = this.resultado();
    if (!pagina) {
      return '';
    }
    const base = pagina.totalElements === 1
      ? '1 servicio encontrado'
      : `${pagina.totalElements} servicios encontrados`;
    const comuna = this.nombreComunaAplicada();
    return comuna ? `${base} en ${comuna}` : base;
  });

  private scrollPendiente = false;
  private focoResultadosPendiente = false;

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

        if (this.scrollPendiente || this.focoResultadosPendiente) {
          const scroll = this.scrollPendiente;
          const foco = this.focoResultadosPendiente;
          this.scrollPendiente = false;
          this.focoResultadosPendiente = false;
          afterNextRender(
            () => {
              const resultados = document.getElementById('resultados');
              if (scroll) {
                const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                resultados?.scrollIntoView({ behavior: reducido ? 'auto' : 'smooth', block: 'start' });
              }
              if (foco) {
                (resultados ?? document.getElementById('estado-error'))?.focus();
              }
            },
            { injector: this.injector },
          );
        }
      });

    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const categoria = params.get('categoria') ?? '';
      const comunaRaw = params.get('comuna');
      const comunaNum = comunaRaw ? Number(comunaRaw) : null;
      const comuna = comunaNum !== null && Number.isFinite(comunaNum) ? comunaNum : null;
      const q = params.get('q') ?? '';
      const page = Number(params.get('page') ?? '0') || 0;

      const filtros: FiltrosAplicados = { q, categoria, comuna };
      const previos = this.aplicados();
      this.aplicados.set(filtros);
      if (previos.q !== q) {
        this.texto.set(q);
      }
      if (previos.categoria !== categoria) {
        this.categoriaSeleccionada.set(categoria);
      }
      if (previos.comuna !== comuna) {
        this.comunaSeleccionada.set(comuna);
      }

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
    this.reintentarCategorias();
    this.reintentarComunas();
  }

  reintentarCategorias(): void {
    this.errorCategorias.set(false);
    this.catalogo.cargarCategorias().subscribe({ error: () => this.errorCategorias.set(true) });
  }

  reintentarComunas(): void {
    this.errorComunas.set(false);
    this.catalogo.cargarComunas().subscribe({ error: () => this.errorComunas.set(true) });
  }

  seleccionarCategoria(evento: Event): void {
    this.categoriaSeleccionada.set((evento.target as HTMLSelectElement).value);
  }

  seleccionarComuna(evento: Event): void {
    const valor = (evento.target as HTMLSelectElement).value;
    this.comunaSeleccionada.set(valor ? Number(valor) : null);
  }

  normalizarTexto(): void {
    const crudo = this.texto();
    const limpio = crudo.trim();
    if (crudo !== limpio) {
      this.texto.set(limpio);
    }
  }

  private anunciar(texto: string): void {
    // Limpia primero: una live region no re-anuncia strings idénticos.
    this.anuncio.set('');
    setTimeout(() => this.anuncio.set(texto));
  }

  aplicar(): void {
    this.normalizarTexto();
    if (!this.hayCambiosPendientes()) {
      return;
    }
    this.filtrosAbiertos.set(false);
    const filtros: FiltrosAplicados = {
      q: this.texto().trim(),
      categoria: this.categoriaSeleccionada(),
      comuna: this.comunaSeleccionada(),
    };
    // Buscar se deshabilita al aplicar y descarta su propio foco: lo movemos a resultados tras la respuesta.
    this.focoResultadosPendiente = true;
    this.router.navigate(['/servicios'], { queryParams: this.paramsDesde(filtros, 0) });
  }

  limpiar(): void {
    const habiaFiltros = this.hayFiltros();
    const habiaBorradores = this.hayCambiosPendientes();
    this.texto.set('');
    this.categoriaSeleccionada.set('');
    this.comunaSeleccionada.set(null);
    if (habiaFiltros) {
      this.focoResultadosPendiente = true;
      this.anunciar('Filtros quitados.');
      this.router.navigate(['/servicios']);
    } else if (habiaBorradores) {
      this.anunciar('Cambios descartados.');
    }
  }

  quitarTexto(): void {
    this.anunciar('Búsqueda quitada.');
    this.aplicarFiltros({ ...this.aplicados(), q: '' });
  }

  quitarCategoria(): void {
    this.anunciar('Categoría quitada.');
    this.aplicarFiltros({ ...this.aplicados(), categoria: '' });
  }

  quitarComuna(): void {
    this.anunciar('Comuna quitada.');
    this.aplicarFiltros({ ...this.aplicados(), comuna: null });
  }

  cambiarPagina(pagina: number): void {
    this.scrollPendiente = true;
    // La grilla queda inert mientras carga y descarta el foco del botón: lo devolvemos a resultados.
    this.focoResultadosPendiente = true;
    const totalPaginas = this.resultado()?.totalPages ?? 0;
    if (totalPaginas > 0) {
      this.anunciar(`Página ${pagina + 1} de ${totalPaginas}.`);
    }
    this.router.navigate(['/servicios'], { queryParams: this.paramsDesde(this.aplicados(), pagina) });
  }

  recargar(): void {
    this.scrollPendiente = true;
    this.focoResultadosPendiente = true;
    const f = this.aplicados();
    this.peticiones.next({
      categoria: f.categoria || undefined,
      comuna: f.comuna ?? undefined,
      q: f.q || undefined,
      page: this.resultado()?.page ?? 0,
      size: TAMANO_PAGINA,
    });
  }

  private aplicarFiltros(filtros: FiltrosAplicados): void {
    this.focoResultadosPendiente = true;
    this.router.navigate(['/servicios'], { queryParams: this.paramsDesde(filtros, 0) });
  }

  private paramsDesde(filtros: FiltrosAplicados, pagina: number): Params {
    const params: Params = {};
    if (filtros.q) {
      params['q'] = filtros.q;
    }
    if (filtros.categoria) {
      params['categoria'] = filtros.categoria;
    }
    if (filtros.comuna !== null) {
      params['comuna'] = filtros.comuna;
    }
    if (pagina > 0) {
      params['page'] = pagina;
    }
    return params;
  }
}
