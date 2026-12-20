import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  Injector,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, NavigationEnd, Params, Router, RouterLink } from '@angular/router';
import { catchError, filter, map, of, Subject, switchMap, tap } from 'rxjs';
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
        <nav class="breadcrumb" aria-label="Miga de pan">
          <a routerLink="/">Inicio</a>
          <span aria-hidden="true">/</span>
          @if (categoriaActual(); as categoria) {
            <a routerLink="/servicios">Servicios</a>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{{ categoria.nombre }}</span>
          } @else {
            <span aria-current="page">Servicios</span>
          }
        </nav>

        <div class="catalogo-encabezado">
          <div>
            <h1>{{ tituloResultado() }}</h1>
            <p class="texto-suave">{{ totalTexto() }}</p>
          </div>
        </div>

        <p class="catalogo-ayuda">
          Busca servicios por categoría y comuna en el Gran Santiago.
        </p>

        <form
          class="filtros-panel"
          role="search"
          aria-label="Filtrar servicios"
          (submit)="$event.preventDefault(); aplicar()"
          (keydown.escape)="cerrarFiltros()"
        >
          <div class="form-group filtro-texto">
            <label for="q">Qué necesitas</label>
            <input
              id="q"
              type="search"
              class="form-control"
              [value]="texto()"
              (input)="texto.set($any($event.target).value)"
              (blur)="normalizarTexto()"
              placeholder="Ej: gasfitería, clases, diseño web"
              autocomplete="off"
              enterkeyhint="search"
            />
          </div>

          <button
            id="toggle-filtros"
            type="button"
            class="btn btn-secondary filtros-toggle"
            aria-controls="filtros-avanzados"
            [attr.aria-expanded]="filtrosAbiertos()"
            (click)="alternarFiltros()"
          >
            Filtros
            @if (hayErrorFiltros()) {
              (error)
            } @else if (filtrosActivosCount() > 0) {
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
                [attr.aria-describedby]="errorCategorias() ? 'categoria-error' : null"
              >
                <option value="" [selected]="categoriaSeleccionada() === ''">Todas las categorías</option>
                @for (categoria of categorias(); track categoria.id) {
                  <option [value]="categoria.slug" [selected]="categoria.slug === categoriaSeleccionada()">{{ categoria.nombre }}</option>
                }
                @if (categoriaSinOpcion()) {
                  <option [value]="categoriaSeleccionada()" [selected]="true">{{ etiquetaCategoriaAplicada() }}</option>
                }
              </select>
              @if (errorCategorias()) {
                <p id="categoria-error" class="form-error" role="alert">
                  No pudimos cargar las categorías.
                  <button
                    type="button"
                    class="link-btn"
                    [disabled]="cargandoCategorias()"
                    (click)="reintentarCategorias()"
                  >
                    {{ cargandoCategorias() ? 'Reintentando…' : 'Reintentar' }}
                  </button>
                </p>
              }
            </div>

            <div class="form-group">
              <label for="comuna">Comuna</label>
              <select
                id="comuna"
                class="form-control"
                (change)="seleccionarComuna($event)"
                [attr.aria-describedby]="errorComunas() ? 'comuna-ayuda comuna-error' : 'comuna-ayuda'"
              >
                <option value="" [selected]="comunaSeleccionada() === null">Todas las comunas</option>
                @for (comuna of comunas(); track comuna.id) {
                  <option [value]="comuna.id" [selected]="comuna.id === comunaSeleccionada()">{{ comuna.nombre }}</option>
                }
                @if (comunaSinOpcion()) {
                  <option [value]="comunaSeleccionada()" [selected]="true">{{ etiquetaComunaAplicada() }}</option>
                }
              </select>
              @if (errorComunas()) {
                <p id="comuna-error" class="form-error" role="alert">
                  No pudimos cargar las comunas.
                  <button
                    type="button"
                    class="link-btn"
                    [disabled]="cargandoComunas()"
                    (click)="reintentarComunas()"
                  >
                    {{ cargandoComunas() ? 'Reintentando…' : 'Reintentar' }}
                  </button>
                </p>
              }
              <p id="comuna-ayuda" class="form-ayuda">Filtra por la comuna donde el profesional presta el servicio.</p>
            </div>
          </div>

          <div class="filtros-acciones">
            <button
              type="submit"
              class="btn btn-primary"
              [attr.aria-disabled]="hayCambiosPendientes() ? null : 'true'"
            >
              Buscar
            </button>
            @if (hayFiltros() || hayCambiosPendientes()) {
              <button type="button" class="btn btn-secondary" (click)="limpiar()">
                {{ hayFiltros() ? 'Quitar todos los filtros' : 'Descartar cambios' }}
              </button>
            }
          </div>
        </form>

        @if (hayCambiosPendientes()) {
          <p class="filtros-pendientes" role="status">
            Tienes cambios sin aplicar. Pulsa Buscar para actualizar los resultados.
          </p>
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
                Categoría: {{ etiquetaCategoriaAplicada() }} <span aria-hidden="true">×</span><span class="sr-only">Quitar categoría</span>
              </button>
            }
            @if (aplicados().comuna !== null) {
              <button type="button" class="chip-removible" (click)="quitarComuna()">
                Comuna: {{ etiquetaComunaAplicada() }} <span aria-hidden="true">×</span><span class="sr-only">Quitar comuna</span>
              </button>
            }
          </div>
        }

        <p class="sr-only" aria-live="polite" aria-atomic="true">{{ anuncio() }}</p>

        @if (fallo()) {
          <div id="estado-error" class="empty-state" role="alert" tabindex="-1">
            <h2 id="estado-error-titulo" class="empty-state-titulo" tabindex="-1">No pudimos cargar los servicios</h2>
            <p>No pudimos cargar los servicios. Pulsa Reintentar para volver a intentarlo.</p>
            <div class="estado-acciones">
              <button type="button" class="btn btn-primary" (click)="recargar()">Reintentar</button>
              @if (hayFiltros()) {
                <button type="button" class="btn btn-secondary" (click)="limpiar()">Quitar todos los filtros</button>
              }
            </div>
          </div>
        } @else if (resultado(); as pagina) {
          @if (cargando()) {
            <div class="loading-inline" role="status" aria-live="polite">
              <span class="spinner spinner-sm" aria-hidden="true"></span>
              <span>Actualizando servicios…</span>
            </div>
          }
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
            <h2 class="sr-only">Resultados</h2>
            @if (pagina.content.length === 0) {
              <div class="empty-state">
                @if (hayFiltros()) {
                  <h3 id="vacio-titulo" tabindex="-1">No encontramos servicios con esos filtros</h3>
                  <p>Prueba quitando un filtro o buscando otra comuna de cobertura en el Gran Santiago.</p>
                  <div class="estado-acciones">
                    <button type="button" class="btn btn-primary" (click)="limpiar()">Quitar todos los filtros</button>
                  </div>
                } @else {
                  <h3 id="vacio-titulo" tabindex="-1">Aún no hay servicios publicados</h3>
                  <p>Cuando alguien publique un servicio, aparecerá aquí.</p>
                  <div class="estado-acciones">
                    <a routerLink="/categorias" class="btn btn-secondary">Ver categorías</a>
                  </div>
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
        } @else if (cargando()) {
          <div class="loading-center" role="status" aria-live="polite">
            <span class="spinner" aria-hidden="true"></span>
            <p>Cargando servicios…</p>
          </div>
        }

        @if (resultado() && !fallo()) {
          <p class="catalogo-nota">
            Las tarifas son estimadas y se acuerdan con el profesional. Tu email y teléfono solo se comparten si el profesional acepta tu solicitud.
          </p>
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
  private readonly title = inject(Title);
  private readonly peticiones = new Subject<FiltrosServicio>();

  readonly categorias = this.catalogo.categorias;
  readonly comunas = this.catalogo.comunas;
  readonly resultado = signal<PageResponse<ServicioResumen> | null>(null);
  readonly cargando = signal(true);
  readonly fallo = signal(false);
  readonly filtrosAbiertos = signal(false);
  readonly errorCategorias = signal(false);
  readonly errorComunas = signal(false);
  readonly cargandoCategorias = signal(false);
  readonly cargandoComunas = signal(false);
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

  readonly hayErrorFiltros = computed(() => this.errorCategorias() || this.errorComunas());

  readonly hayCambiosPendientes = computed(() => {
    const f = this.aplicados();
    return (
      this.texto().trim() !== f.q ||
      this.categoriaSeleccionada() !== f.categoria ||
      this.comunaSeleccionada() !== f.comuna
    );
  });

  readonly categoriaActual = computed(() => {
    const slug = this.aplicados().categoria;
    if (!slug) {
      return null;
    }
    return this.categorias().find((c) => c.slug === slug) ?? null;
  });

  readonly nombreCategoriaAplicada = computed(() => this.categoriaActual()?.nombre ?? '');

  readonly etiquetaCategoriaAplicada = computed(
    () => this.nombreCategoriaAplicada() || 'Categoría no disponible',
  );

  readonly nombreComunaAplicada = computed(() => {
    const id = this.aplicados().comuna;
    if (id === null) {
      return '';
    }
    return this.comunas().find((c) => c.id === id)?.nombre ?? '';
  });

  readonly etiquetaComunaAplicada = computed(
    () => this.nombreComunaAplicada() || 'Comuna no disponible',
  );

  /** El select debe mostrar una opción de reserva si el valor elegido no está en la lista. */
  readonly categoriaSinOpcion = computed(() => {
    const slug = this.categoriaSeleccionada();
    if (!slug) {
      return false;
    }
    if (this.errorCategorias()) {
      return true;
    }
    return this.categorias().length > 0 && !this.categorias().some((c) => c.slug === slug);
  });

  readonly comunaSinOpcion = computed(() => {
    const id = this.comunaSeleccionada();
    if (id === null) {
      return false;
    }
    if (this.errorComunas()) {
      return true;
    }
    return this.comunas().length > 0 && !this.comunas().some((c) => c.id === id);
  });

  readonly tituloResultado = computed(() => this.categoriaActual()?.nombre ?? 'Servicios disponibles');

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
  private inicializado = false;
  private silenciarNavegacion = false;
  private paginaSolicitada = 0;
  private avisoPendiente: ((total: string) => string) | null = null;
  private anuncioTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.anuncioTimer !== null) {
        clearTimeout(this.anuncioTimer);
      }
    });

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
        const aviso = this.avisoPendiente;
        this.avisoPendiente = null;
        if (respuesta.ok) {
          this.resultado.set(respuesta.pagina);
          if (aviso && (this.scrollPendiente || this.focoResultadosPendiente)) {
            this.anunciar(aviso(this.totalTexto()));
          }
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
                const destinoScroll = resultados ?? document.getElementById('estado-error');
                const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                destinoScroll?.scrollIntoView({ behavior: reducido ? 'auto' : 'smooth', block: 'start' });
              }
              if (foco) {
                const destino =
                  document.getElementById('estado-error-titulo') ??
                  document.getElementById('vacio-titulo') ??
                  resultados ??
                  document.getElementById('estado-error');
                destino?.focus();
              }
            },
            { injector: this.injector },
          );
        }
      });

    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const categoria = params.get('categoria') ?? '';
      const comunaRaw = params.get('comuna');
      const comunaValida = comunaRaw !== null && /^[1-9]\d*$/.test(comunaRaw);
      const comuna = comunaValida ? Number(comunaRaw) : null;
      const comunaInvalida = comunaRaw !== null && !comunaValida;
      const q = params.get('q') ?? '';
      const pageRaw = params.get('page');
      const pageValida =
        pageRaw !== null && /^\d+$/.test(pageRaw) && String(Number(pageRaw)) === pageRaw;
      const page = pageValida ? Number(pageRaw) : 0;
      const pageInvalida = pageRaw !== null && !pageValida;

      if (comunaInvalida || pageInvalida) {
        // Sanea la URL con replaceUrl en vez de propagar basura a la API.
        this.anunciar('Ese filtro ya no es válido.');
        this.silenciarNavegacion = true;
        this.router.navigate(['/servicios'], {
          queryParams: this.paramsDesde({ q, categoria, comuna }, page),
          replaceUrl: true,
        });
        return;
      }

      const filtros: FiltrosAplicados = { q, categoria, comuna };
      const previos = this.aplicados();
      const cambioFiltros =
        previos.q !== q || previos.categoria !== categoria || previos.comuna !== comuna;
      const silenciada = this.silenciarNavegacion;
      this.silenciarNavegacion = false;
      const navegacionExterna =
        this.inicializado &&
        !silenciada &&
        !this.scrollPendiente &&
        !this.focoResultadosPendiente &&
        cambioFiltros;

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
      this.paginaSolicitada = page;

      if (navegacionExterna) {
        // Atrás/adelante o edición manual de la URL: mismo feedback que aplicar filtros.
        this.focoResultadosPendiente = true;
        this.avisoPendiente = (total) =>
          this.hayFiltros() ? `Filtros actualizados. ${total}` : `Filtros quitados. ${total}`;
      }
      this.inicializado = true;

      this.peticiones.next({
        categoria: categoria || undefined,
        comuna: comuna ?? undefined,
        q: q || undefined,
        page,
        size: TAMANO_PAGINA,
      });
    });

    // F24: dynamic document title (survives NavigationEnd's static route title).
    effect(() => this.actualizarTitulo());
    this.router.events
      .pipe(
        filter((evento): evento is NavigationEnd => evento instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => this.actualizarTitulo());

    // F8: validate applied categoria/comuna against loaded master data; drop invalid ones.
    effect(() => {
      const aplicados = this.aplicados();
      const categorias = this.categorias();
      const comunas = this.comunas();

      if (
        aplicados.categoria &&
        !this.errorCategorias() &&
        categorias.length > 0 &&
        !categorias.some((c) => c.slug === aplicados.categoria)
      ) {
        this.silenciarNavegacion = true;
        this.focoResultadosPendiente = true;
        this.anunciar('Esa categoría ya no está disponible.');
        this.router.navigate(['/servicios'], {
          queryParams: this.paramsDesde({ ...aplicados, categoria: '' }, 0),
          replaceUrl: true,
        });
        return;
      }

      if (
        aplicados.comuna !== null &&
        !this.errorComunas() &&
        comunas.length > 0 &&
        !comunas.some((c) => c.id === aplicados.comuna)
      ) {
        this.silenciarNavegacion = true;
        this.focoResultadosPendiente = true;
        this.anunciar('Esa comuna ya no está disponible.');
        this.router.navigate(['/servicios'], {
          queryParams: this.paramsDesde({ ...aplicados, comuna: null }, 0),
          replaceUrl: true,
        });
      }
    });
  }

  ngOnInit(): void {
    this.reintentarCategorias();
    this.reintentarComunas();
  }

  reintentarCategorias(): void {
    if (this.cargandoCategorias()) {
      return;
    }
    this.errorCategorias.set(false);
    this.cargandoCategorias.set(true);
    this.catalogo.cargarCategorias().subscribe({
      next: () => this.cargandoCategorias.set(false),
      error: () => {
        this.cargandoCategorias.set(false);
        this.errorCategorias.set(true);
        this.filtrosAbiertos.set(true);
      },
    });
  }

  reintentarComunas(): void {
    if (this.cargandoComunas()) {
      return;
    }
    this.errorComunas.set(false);
    this.cargandoComunas.set(true);
    this.catalogo.cargarComunas().subscribe({
      next: () => this.cargandoComunas.set(false),
      error: () => {
        this.cargandoComunas.set(false);
        this.errorComunas.set(true);
        this.filtrosAbiertos.set(true);
      },
    });
  }

  alternarFiltros(): void {
    this.filtrosAbiertos.update((abierto) => !abierto);
    if (!this.filtrosAbiertos()) {
      return;
    }
    afterNextRender(() => document.getElementById('categoria')?.focus(), {
      injector: this.injector,
    });
  }

  cerrarFiltros(): void {
    const boton = document.getElementById('toggle-filtros') as HTMLButtonElement | null;
    if (!this.filtrosAbiertos() || !boton || boton.offsetParent === null) {
      return;
    }
    this.filtrosAbiertos.set(false);
    boton.focus();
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
    if (this.anuncioTimer !== null) {
      clearTimeout(this.anuncioTimer);
    }
    this.anuncio.set('');
    this.anuncioTimer = setTimeout(() => {
      this.anuncioTimer = null;
      this.anuncio.set(texto);
    });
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
    this.focoResultadosPendiente = true;
    this.avisoPendiente = (total) => total;
    this.router.navigate(['/servicios'], { queryParams: this.paramsDesde(filtros, 0) });
  }

  limpiar(): void {
    this.filtrosAbiertos.set(false);
    const habiaFiltros = this.hayFiltros();
    const habiaBorradores = this.hayCambiosPendientes();
    this.texto.set('');
    this.categoriaSeleccionada.set('');
    this.comunaSeleccionada.set(null);
    if (habiaFiltros) {
      this.focoResultadosPendiente = true;
      this.avisoPendiente = (total) => `Filtros quitados. ${total}`;
      this.router.navigate(['/servicios']);
    } else if (habiaBorradores) {
      this.anunciar('Cambios descartados.');
    }
  }

  quitarTexto(): void {
    this.avisoPendiente = (total) => `Búsqueda quitada. ${total}`;
    this.aplicarFiltros({ ...this.aplicados(), q: '' });
  }

  quitarCategoria(): void {
    this.avisoPendiente = (total) => `Categoría quitada. ${total}`;
    this.aplicarFiltros({ ...this.aplicados(), categoria: '' });
  }

  quitarComuna(): void {
    this.avisoPendiente = (total) => `Comuna quitada. ${total}`;
    this.aplicarFiltros({ ...this.aplicados(), comuna: null });
  }

  cambiarPagina(pagina: number): void {
    this.scrollPendiente = true;
    // La grilla queda inert mientras carga y descarta el foco del botón: lo devolvemos a resultados.
    this.focoResultadosPendiente = true;
    const totalPaginas = this.resultado()?.totalPages ?? 0;
    if (totalPaginas > 0) {
      const numero = pagina + 1;
      this.avisoPendiente = (total) => `Página ${numero} de ${totalPaginas}. ${total}`;
    }
    this.router.navigate(['/servicios'], { queryParams: this.paramsDesde(this.aplicados(), pagina) });
  }

  recargar(): void {
    this.scrollPendiente = true;
    this.focoResultadosPendiente = true;
    this.avisoPendiente = (total) => total;
    const f = this.aplicados();
    this.peticiones.next({
      categoria: f.categoria || undefined,
      comuna: f.comuna ?? undefined,
      q: f.q || undefined,
      page: this.paginaSolicitada,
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

  private actualizarTitulo(): void {
    const categoria = this.categoriaActual();
    this.title.setTitle(
      categoria ? `${categoria.nombre} — Servicios — SkillLink` : 'Servicios — SkillLink',
    );
  }
}
