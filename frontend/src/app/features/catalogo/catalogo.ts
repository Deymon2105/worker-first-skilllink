import { HttpErrorResponse } from '@angular/common/http';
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
import { catchError, filter, fromEvent, map, of, Subject, switchMap, tap } from 'rxjs';
import { FiltrosServicio, PageResponse, ServicioResumen } from '../../core/models';
import { CatalogoService } from '../../core/services/catalogo.service';
import { ServicioService } from '../../core/services/servicio.service';
import { ServicioCard } from '../../shared/servicio-card';

const TAMANO_PAGINA = 9;
const MAX_TEXTO_BUSQUEDA = 100;

interface FiltrosAplicados {
  q: string;
  categoria: string;
  comuna: number | null;
}

type FalloCatalogo = 'conexion' | 'servidor' | 'noEncontrado';

const SIN_FILTROS: FiltrosAplicados = { q: '', categoria: '', comuna: null };

interface EstadoDeshacer {
  filtros: FiltrosAplicados;
  pagina: number;
}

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
          } @else if (aplicados().categoria) {
            <a routerLink="/servicios">Servicios</a>
          } @else {
            <span aria-current="page">Servicios</span>
          }
        </nav>

        <div class="catalogo-encabezado">
          <div>
            <h1>{{ tituloResultado() }}</h1>
            @if (totalTexto()) {
              <p class="texto-suave">{{ totalTexto() }}</p>
            }
          </div>
        </div>

        <form
          id="filtros-panel"
          class="filtros-panel"
          role="search"
          aria-label="Filtrar servicios"
          (submit)="$event.preventDefault(); aplicar()"
          (keydown.escape)="alPresionarEscape($event)"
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
              [attr.maxlength]="maxTextoBusqueda"
            />
          </div>

          <button
            id="toggle-filtros"
            type="button"
            class="btn btn-secondary filtros-toggle"
            aria-controls="filtros-avanzados"
            [attr.aria-expanded]="filtrosAbiertos()"
            [attr.inert]="barraFiltrosVisible() ? '' : null"
            (click)="alternarFiltros()"
          >
            Filtros
            @if (hayErrorFiltros()) {
              (error)
            } @else if (filtrosActivosCount() > 0) {
              ({{ filtrosActivosCount() }})
            }
            @if (hayCambiosPendientes()) {
              <span class="filtros-toggle-pendiente" aria-hidden="true"></span>
              <span class="sr-only"> (cambios sin aplicar)</span>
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
              <p id="comuna-ayuda" class="form-ayuda">Comunas del Gran Santiago donde el profesional presta el servicio.</p>
            </div>
          </div>

          <div class="filtros-acciones">
            <button
              type="submit"
              class="btn btn-primary"
              [attr.aria-disabled]="puedeBuscar() ? null : 'true'"
            >
              Buscar
            </button>
            @if (hayFiltros() || hayCambiosPendientes()) {
              <button type="button" class="btn btn-secondary" (click)="limpiar()">
                {{ hayFiltros() ? 'Quitar todos los filtros' : 'Descartar cambios' }}
              </button>
            }
            @if (hayCambiosPendientes()) {
              <span class="filtros-pendientes" role="status">Cambios sin aplicar</span>
            }
          </div>
        </form>

        @if (barraFiltrosVisible()) {
          <div class="filtros-barra" role="group" aria-label="Filtros rápidos">
            <button
              type="button"
              class="btn btn-secondary btn-sm"
              aria-controls="filtros-avanzados"
              [attr.aria-expanded]="filtrosAbiertos()"
              (click)="alternarFiltros(true)"
            >
              Filtros
              @if (hayErrorFiltros()) {
                (error)
              } @else if (filtrosActivosCount() > 0) {
                ({{ filtrosActivosCount() }})
              }
              @if (hayCambiosPendientes()) {
                <span class="filtros-toggle-pendiente" aria-hidden="true"></span>
                <span class="sr-only"> (cambios sin aplicar)</span>
              }
            </button>
            <button
              type="button"
              class="btn btn-primary btn-sm"
              [attr.aria-disabled]="puedeBuscar() ? null : 'true'"
              (click)="aplicar()"
            >
              Buscar
            </button>
          </div>
        }

        @if (hayFiltros()) {
          <div class="filtros-activos" role="group" aria-label="Filtros activos">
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

        @if (filtrosParaDeshacer(); as previos) {
          <div class="filtros-deshacer" role="group" aria-label="Filtros quitados">
            <span>Se quitaron los filtros.</span>
            <button type="button" class="link-btn" (click)="deshacerFiltros(previos)">Deshacer</button>
          </div>
        }

        <p class="sr-only" aria-live="polite" aria-atomic="true">{{ anuncio() }}</p>

        @if (fallo(); as tipoFallo) {
          <div id="estado-error" class="empty-state" tabindex="-1">
            <h2 id="estado-error-titulo" class="empty-state-titulo" tabindex="-1">{{ tituloFallo() }}</h2>
            <p>{{ mensajeFallo() }}</p>
            <div class="estado-acciones">
              @if (tipoFallo !== 'noEncontrado') {
                <button type="button" class="btn btn-primary" (click)="recargar()">Reintentar</button>
              }
              @if (hayFiltros()) {
                <button
                  type="button"
                  class="btn"
                  [class.btn-primary]="tipoFallo === 'noEncontrado'"
                  [class.btn-secondary]="tipoFallo !== 'noEncontrado'"
                  (click)="limpiar()"
                >
                  Quitar todos los filtros
                </button>
              }
              @if (tipoFallo === 'noEncontrado' && !hayFiltros()) {
                <a routerLink="/" class="btn btn-primary">Volver al inicio</a>
              }
            </div>
          </div>
        } @else if (resultado(); as pagina) {
          @if (cargando()) {
            <div class="loading-inline" role="status">
              <span class="spinner spinner-sm" aria-hidden="true"></span>
              <span>Actualizando servicios…</span>
            </div>
          }
          <div
            id="resultados"
            class="resultados"
            role="region"
            aria-labelledby="resultados-titulo"
            tabindex="-1"
            [class.cargando]="cargando()"
            [attr.aria-busy]="cargando()"
            [attr.inert]="cargando() ? '' : null"
          >
            <h2 id="resultados-titulo" class="sr-only">Resultados</h2>
            @if (pagina.content.length === 0) {
              @if (pagina.page > 0 && pagina.totalPages > 0) {
                <div class="empty-state">
                  <h3 id="pagina-fuera-titulo" tabindex="-1">Esta página ya no existe</h3>
                  <p>Los resultados cambiaron y esta página quedó fuera de rango. Vuelve a la página 1 para seguir explorando.</p>
                  <div class="estado-acciones">
                    <button type="button" class="btn btn-primary" (click)="irAPrimeraPagina()">Ir a la página 1</button>
                  </div>
                </div>
              } @else if (hayFiltros()) {
                <div class="empty-state">
                  <h3 id="vacio-titulo" tabindex="-1">No encontramos servicios con esos filtros</h3>
                  <p>Prueba quitando un filtro o buscando otra comuna de cobertura en el Gran Santiago.</p>
                  <div class="estado-acciones">
                    @if (aplicados().q) {
                      <button
                        type="button"
                        class="btn"
                        [class.btn-primary]="filtrosActivosCount() === 1"
                        [class.btn-secondary]="filtrosActivosCount() > 1"
                        (click)="quitarTexto()"
                      >
                        Quitar búsqueda
                      </button>
                    }
                    @if (aplicados().categoria) {
                      <button
                        type="button"
                        class="btn"
                        [class.btn-primary]="filtrosActivosCount() === 1"
                        [class.btn-secondary]="filtrosActivosCount() > 1"
                        (click)="quitarCategoria()"
                      >
                        Quitar categoría: {{ etiquetaCategoriaAplicada() }}
                      </button>
                    }
                    @if (aplicados().comuna !== null) {
                      <button
                        type="button"
                        class="btn"
                        [class.btn-primary]="filtrosActivosCount() === 1"
                        [class.btn-secondary]="filtrosActivosCount() > 1"
                        (click)="quitarComuna()"
                      >
                        Quitar comuna: {{ etiquetaComunaAplicada() }}
                      </button>
                    }
                    @if (filtrosActivosCount() > 1) {
                      <button type="button" class="btn btn-secondary" (click)="limpiar()">Quitar todos los filtros</button>
                    }
                  </div>
                </div>
              } @else {
                <div class="empty-state">
                  <h3 id="vacio-titulo" tabindex="-1">Aún no hay servicios publicados</h3>
                  <p>¿Ofreces un servicio? Publica lo que haces para que te encuentren. Cuando alguien publique un servicio, aparecerá aquí.</p>
                  <div class="estado-acciones">
                    <a routerLink="/panel/servicios/nuevo" class="btn btn-primary">Publicar servicio</a>
                    <a routerLink="/categorias" class="btn btn-secondary">Ver categorías</a>
                  </div>
                </div>
              }
            } @else {
              <div class="services-grid">
                @for (servicio of pagina.content; track servicio.id) {
                  <app-servicio-card
                    [servicio]="servicio"
                    [comunaFiltrada]="aplicados().comuna"
                    [categoriaFiltrada]="aplicados().categoria || null"
                  />
                }
              </div>
            }
          </div>

          @if (pagina.totalPages > 1) {
            <nav id="paginacion" class="pagination" aria-label="Paginación">
              <button
                type="button"
                class="btn btn-sm btn-secondary"
                [attr.aria-disabled]="paginaEfectiva() === 0 ? 'true' : null"
                (click)="paginaEfectiva() > 0 && cambiarPagina(paginaEfectiva() - 1)"
              >
                Anterior
              </button>
              @for (item of paginasVisibles(); track $index) {
                @if (item === '…') {
                  <span class="pagination-elipsis" aria-hidden="true">…</span>
                } @else {
                  <button
                    type="button"
                    class="btn btn-sm btn-secondary"
                    [class.btn-primary]="item === paginaEfectiva()"
                    [attr.aria-current]="item === paginaEfectiva() ? 'page' : null"
                    [attr.aria-label]="'Página ' + (item + 1) + ' de ' + pagina.totalPages"
                    (click)="item !== paginaEfectiva() && cambiarPagina(item)"
                  >
                    {{ item + 1 }}
                  </button>
                }
              }
              <button
                type="button"
                class="btn btn-sm btn-secondary"
                [attr.aria-disabled]="paginaEfectiva() + 1 >= pagina.totalPages ? 'true' : null"
                (click)="paginaEfectiva() + 1 < pagina.totalPages && cambiarPagina(paginaEfectiva() + 1)"
              >
                Siguiente
              </button>
            </nav>
          }
        } @else if (cargando()) {
          <div class="loading-center" role="status">
            <span class="spinner" aria-hidden="true"></span>
            <p>Cargando servicios…</p>
          </div>
        }

        @if (resultado() && !fallo()) {
          <div class="catalogo-notas">
            <p class="catalogo-nota">Las tarifas son estimadas y se acuerdan con el profesional.</p>
            <p class="catalogo-nota">Tu email y teléfono solo se comparten si el profesional acepta tu solicitud.</p>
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
  private readonly title = inject(Title);
  private readonly peticiones = new Subject<FiltrosServicio>();

  readonly maxTextoBusqueda = MAX_TEXTO_BUSQUEDA;
  readonly categorias = this.catalogo.categorias;
  readonly comunas = this.catalogo.comunas;
  readonly resultado = signal<PageResponse<ServicioResumen> | null>(null);
  readonly cargando = signal(true);
  readonly fallo = signal<FalloCatalogo | null>(null);
  readonly filtrosAbiertos = signal(false);
  readonly errorCategorias = signal(false);
  readonly errorComunas = signal(false);
  readonly cargandoCategorias = signal(false);
  readonly cargandoComunas = signal(false);
  readonly anuncio = signal('');
  readonly barraFiltrosVisible = signal(false);
  readonly filtrosParaDeshacer = signal<EstadoDeshacer | null>(null);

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

  readonly puedeBuscar = computed(() => this.hayCambiosPendientes() || this.fallo() !== null);

  /** La URL puede traer una página fuera de rango; la navegación opera sobre el rango real. */
  readonly paginaEfectiva = computed(() => {
    const pagina = this.resultado();
    if (!pagina || pagina.totalPages === 0) {
      return 0;
    }
    return Math.min(Math.max(pagina.page, 0), pagina.totalPages - 1);
  });

  /** Páginas a mostrar: extremos, actual y vecinas, con elipsis cuando hay huecos. */
  readonly paginasVisibles = computed<Array<number | '…'>>(() => {
    const pagina = this.resultado();
    if (!pagina || pagina.totalPages <= 1) {
      return [];
    }
    const actual = this.paginaEfectiva();
    const indices = new Set<number>([
      0,
      pagina.totalPages - 1,
      actual - 1,
      actual,
      actual + 1,
    ]);
    const validos = [...indices].filter((i) => i >= 0 && i < pagina.totalPages).sort((a, b) => a - b);
    const salida: Array<number | '…'> = [];
    validos.forEach((indice, posicion) => {
      if (posicion > 0 && indice - validos[posicion - 1] > 1) {
        salida.push('…');
      }
      salida.push(indice);
    });
    return salida;
  });

  readonly tituloFallo = computed(() =>
    this.fallo() === 'noEncontrado' ? 'No encontramos lo que buscabas' : 'No pudimos cargar los servicios',
  );

  readonly mensajeFallo = computed(() => {
    switch (this.fallo()) {
      case 'conexion':
        return 'No pudimos conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.';
      case 'servidor':
        return 'Ocurrió un error al cargar los servicios. Vuelve a intentarlo.';
      case 'noEncontrado':
        return 'El recurso solicitado ya no está disponible. Prueba quitar los filtros o volver al inicio.';
      default:
        return '';
    }
  });

  readonly categoriaActual = computed(() => {
    const valor = this.aplicados().categoria;
    if (!valor) {
      return null;
    }
    return this.categorias().find((c) => this.categoriaCoincide(c, valor)) ?? null;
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

  readonly tituloResultado = computed(() => {
    const categoria = this.categoriaActual()?.nombre;
    const comuna = this.nombreComunaAplicada();
    if (categoria && comuna) {
      return `${categoria} en ${comuna}`;
    }
    if (categoria) {
      return categoria;
    }
    if (comuna) {
      return `Servicios en ${comuna}`;
    }
    return 'Servicios disponibles';
  });

  readonly totalTexto = computed(() => {
    const pagina = this.resultado();
    if (!pagina || this.cargando()) {
      return '';
    }
    return pagina.totalElements === 1
      ? '1 servicio encontrado'
      : `${pagina.totalElements} servicios encontrados`;
  });

  private scrollPendiente = false;
  private focoResultadosPendiente = false;
  private inicializado = false;
  private silenciarNavegacion = false;
  private paginaSolicitada = 0;
  private avisoPendiente: ((total: string) => string) | null = null;
  private anuncioTimer: ReturnType<typeof setTimeout> | null = null;
  private deshacerTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.anuncioTimer !== null) {
        clearTimeout(this.anuncioTimer);
      }
      this.cancelarDeshacer();
    });

    this.peticiones
      .pipe(
        tap(() => {
          this.cargando.set(true);
          this.fallo.set(null);
        }),
        switchMap((filtros) =>
          this.servicioService.buscar(filtros).pipe(
            map((pagina) => ({ ok: true as const, pagina, status: 0 })),
            catchError((error: unknown) => {
              const status = error instanceof HttpErrorResponse ? error.status : 0;
              return of({ ok: false as const, pagina: null, status });
            }),
          ),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((respuesta) => {
        if (this.silenciarNavegacion) {
          // Hay una navegación de saneo pendiente: la respuesta de la URL vieja se descarta.
          return;
        }
        if (
          !respuesta.ok &&
          (respuesta.status === 404 || respuesta.status === 400) &&
          this.aplicados().categoria
        ) {
          // El backend no conoce la categoría pedida: descartarla y reintentar sin ella.
          const aplicados = this.aplicados();
          this.silenciarNavegacion = true;
          this.focoResultadosPendiente = true;
          this.avisoPendiente = () => 'Esa categoría ya no está disponible.';
          this.cargando.set(true);
          this.router.navigate(['/servicios'], {
            queryParams: this.paramsDesde({ ...aplicados, categoria: '' }, this.paginaSolicitada),
            replaceUrl: true,
          });
          return;
        }

        this.cargando.set(false);
        const aviso = this.avisoPendiente;
        this.avisoPendiente = null;
        const enfocara = this.focoResultadosPendiente || this.scrollPendiente;

        if (respuesta.ok) {
          this.fallo.set(null);
          this.resultado.set(respuesta.pagina);
          if (aviso) {
            this.anunciar(aviso(this.totalTexto()));
          }
        } else {
          this.resultado.set(null);
          const tipo: FalloCatalogo =
            respuesta.status === 0
              ? 'conexion'
              : respuesta.status === 404 || respuesta.status === 400
                ? 'noEncontrado'
                : 'servidor';
          this.fallo.set(tipo);
          if (!enfocara) {
            this.anunciar(`${this.tituloFallo()}. ${this.mensajeFallo()}`);
          }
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
                  document.getElementById('pagina-fuera-titulo') ??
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
      const categoriaRaw = params.get('categoria') ?? '';
      const categoria = categoriaRaw.trim();
      const comunaRaw = params.get('comuna');
      const comunaValida = comunaRaw !== null && /^[1-9]\d*$/.test(comunaRaw);
      const comuna = comunaValida ? Number(comunaRaw) : null;
      const comunaInvalida = comunaRaw !== null && !comunaValida;
      const qRaw = params.get('q') ?? '';
      const q = qRaw.trim().slice(0, MAX_TEXTO_BUSQUEDA);
      const pageRaw = params.get('page');
      const pageValida =
        pageRaw !== null && /^\d+$/.test(pageRaw) && String(Number(pageRaw)) === pageRaw;
      const page = pageValida ? Number(pageRaw) : 0;
      const pageInvalida = pageRaw !== null && !pageValida;
      const parametrosCambiaron = q !== qRaw || categoria !== categoriaRaw;

      if (comunaInvalida || pageInvalida || parametrosCambiaron) {
        if (comunaInvalida || pageInvalida) {
          this.anunciar('Ese filtro ya no es válido.');
        }
        this.silenciarNavegacion = true;
        this.router.navigate(['/servicios'], {
          queryParams: this.paramsDesde({ q, categoria, comuna }, page),
          replaceUrl: true,
        });
        return;
      }

      const categoriasListas = this.categorias().length > 0 && !this.errorCategorias();
      const comunasListas = this.comunas().length > 0 && !this.errorComunas();
      let categoriaEfectiva = categoria;
      let comunaEfectiva = comuna;
      const motivos: string[] = [];

      if (
        categoria &&
        categoriasListas &&
        !this.categorias().some((c) => this.categoriaCoincide(c, categoria))
      ) {
        categoriaEfectiva = '';
        motivos.push('Esa categoría ya no está disponible.');
      }
      if (
        comuna !== null &&
        comunasListas &&
        !this.comunas().some((c) => c.id === comuna)
      ) {
        comunaEfectiva = null;
        motivos.push('Esa comuna ya no está disponible.');
      }

      if (categoriaEfectiva !== categoria || comunaEfectiva !== comuna) {
        const aviso = motivos.join(' ');
        this.silenciarNavegacion = true;
        this.focoResultadosPendiente = true;
        this.avisoPendiente = () => aviso;
        this.router.navigate(['/servicios'], {
          queryParams: this.paramsDesde(
            { q, categoria: categoriaEfectiva, comuna: comunaEfectiva },
            page,
          ),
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

    // Valida filtros aplicados cuando los maestros terminan de cargar después del primer parseo.
    effect(() => {
      if (this.silenciarNavegacion) {
        return;
      }
      const aplicados = this.aplicados();
      const categorias = this.categorias();
      const comunas = this.comunas();
      const categoriasListas = categorias.length > 0 && !this.errorCategorias();
      const comunasListas = comunas.length > 0 && !this.errorComunas();
      if (!categoriasListas && !comunasListas) {
        return;
      }

      let categoria = aplicados.categoria;
      let comuna = aplicados.comuna;
      const motivos: string[] = [];

      if (
        categoria &&
        categoriasListas &&
        !categorias.some((c) => this.categoriaCoincide(c, categoria))
      ) {
        categoria = '';
        motivos.push('Esa categoría ya no está disponible.');
      }
      if (comuna !== null && comunasListas && !comunas.some((c) => c.id === comuna)) {
        comuna = null;
        motivos.push('Esa comuna ya no está disponible.');
      }

      if (categoria !== aplicados.categoria || comuna !== aplicados.comuna) {
        const aviso = motivos.join(' ');
        this.silenciarNavegacion = true;
        this.focoResultadosPendiente = true;
        this.avisoPendiente = () => aviso;
        this.router.navigate(['/servicios'], {
          queryParams: this.paramsDesde({ ...aplicados, categoria, comuna }, this.paginaSolicitada),
          replaceUrl: true,
        });
      }
    });

    // Barra rápida: solo aparece cuando el panel ya salió de la pantalla en móvil.
    afterNextRender(
      () => {
        const panel = document.getElementById('filtros-panel');
        if (!panel) {
          return;
        }
        const actualizar = () => {
          this.barraFiltrosVisible.set(
            window.innerWidth <= 768 && panel.getBoundingClientRect().bottom < 0,
          );
        };
        fromEvent(window, 'scroll', { passive: true })
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe(actualizar);
        fromEvent(window, 'resize', { passive: true })
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe(actualizar);
        actualizar();
      },
      { injector: this.injector },
    );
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

  alternarFiltros(desdeBarra = false): void {
    const abrir = desdeBarra ? true : !this.filtrosAbiertos();
    this.filtrosAbiertos.set(abrir);
    if (!abrir) {
      return;
    }
    afterNextRender(
      () => {
        if (desdeBarra) {
          const panel = document.getElementById('filtros-panel');
          const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          panel?.scrollIntoView({ behavior: reducido ? 'auto' : 'smooth', block: 'start' });
        }
        document.getElementById('categoria')?.focus();
      },
      { injector: this.injector },
    );
  }

  cerrarFiltros(): void {
    const boton = document.getElementById('toggle-filtros') as HTMLButtonElement | null;
    if (!this.filtrosAbiertos() || !boton || boton.offsetParent === null) {
      return;
    }
    this.filtrosAbiertos.set(false);
    boton.focus();
  }

  alPresionarEscape(evento: Event): void {
    const objetivo = evento.target as HTMLElement | null;
    if (objetivo?.id === 'q' || objetivo?.tagName === 'SELECT') {
      return;
    }
    this.cerrarFiltros();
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
    this.cancelarDeshacer();
    this.normalizarTexto();
    if (!this.hayCambiosPendientes()) {
      if (this.fallo()) {
        this.recargar();
      } else {
        this.anunciar('Los filtros ya están aplicados.');
      }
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
    this.cancelarDeshacer();
    if (habiaFiltros) {
      this.filtrosParaDeshacer.set({
        filtros: { ...this.aplicados() },
        pagina: this.paginaSolicitada,
      });
      this.deshacerTimer = setTimeout(() => this.cancelarDeshacer(), 10000);
    }
    this.texto.set('');
    this.categoriaSeleccionada.set('');
    this.comunaSeleccionada.set(null);
    if (habiaFiltros) {
      this.focoResultadosPendiente = true;
      this.avisoPendiente = (total) => `Filtros quitados. Puedes deshacerlo. ${total}`;
      this.router.navigate(['/servicios']);
    } else if (habiaBorradores) {
      this.anunciar('Cambios descartados.');
    }
  }

  deshacerFiltros(previos: EstadoDeshacer): void {
    this.cancelarDeshacer();
    this.aplicados.set({ ...previos.filtros });
    this.texto.set(previos.filtros.q);
    this.categoriaSeleccionada.set(previos.filtros.categoria);
    this.comunaSeleccionada.set(previos.filtros.comuna);
    this.focoResultadosPendiente = true;
    this.avisoPendiente = (total) => `Filtros restaurados. ${total}`;
    this.router.navigate(['/servicios'], {
      queryParams: this.paramsDesde(previos.filtros, previos.pagina),
    });
  }

  private cancelarDeshacer(): void {
    if (this.deshacerTimer !== null) {
      clearTimeout(this.deshacerTimer);
      this.deshacerTimer = null;
    }
    this.filtrosParaDeshacer.set(null);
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
    // La paginación vive fuera de #resultados: conserva el foco mientras la grilla está inert.
    this.cancelarDeshacer();
    const totalPaginas = this.resultado()?.totalPages ?? 0;
    if (totalPaginas > 0) {
      const numero = pagina + 1;
      this.avisoPendiente = (total) => `Página ${numero} de ${totalPaginas}. ${total}`;
    }
    this.router.navigate(['/servicios'], { queryParams: this.paramsDesde(this.aplicados(), pagina) });
  }

  irAPrimeraPagina(): void {
    this.cancelarDeshacer();
    this.scrollPendiente = true;
    this.focoResultadosPendiente = true;
    this.router.navigate(['/servicios'], { queryParams: this.paramsDesde(this.aplicados(), 0) });
  }

  recargar(): void {
    this.cancelarDeshacer();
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
    this.cancelarDeshacer();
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

  private categoriaCoincide(categoria: { id: number; slug: string }, valor: string): boolean {
    const buscado = valor.toLowerCase();
    return (
      categoria.slug === valor ||
      categoria.slug.toLowerCase() === buscado ||
      String(categoria.id) === valor
    );
  }

  private actualizarTitulo(): void {
    const categoria = this.categoriaActual()?.nombre;
    const comuna = this.nombreComunaAplicada();
    let contexto = 'Servicios';
    if (categoria && comuna) {
      contexto = `${categoria} en ${comuna}`;
    } else if (categoria) {
      contexto = categoria;
    } else if (comuna) {
      contexto = `Servicios en ${comuna}`;
    }
    this.title.setTitle(`${contexto} — SkillLink`);
  }
}
