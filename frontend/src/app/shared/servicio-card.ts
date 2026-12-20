import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ServicioResumen } from '../core/models';
import { IconoCategoria } from './icono-categoria';
import { PrecioRangoPipe } from './precio-rango.pipe';

@Component({
  selector: 'app-servicio-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, IconoCategoria, PrecioRangoPipe],
  template: `
    <article class="service-card-new">
      @if (servicio().imagenUrl) {
        <div class="service-img-new" aria-hidden="true">
          <img [src]="servicio().imagenUrl" alt="" loading="lazy" />
        </div>
      }

      <div class="service-body-new">
        @if (mostrarCategoria() || !servicio().imagenUrl) {
          <div class="service-header-row">
            @if (mostrarCategoria()) {
              <span class="service-category-badge">{{ servicio().categoria.nombre }}</span>
            }
            @if (!servicio().imagenUrl) {
              <span class="service-icon-badge" aria-hidden="true">
                <app-icono-categoria [slug]="servicio().categoria.slug" />
              </span>
            }
          </div>
        }

        <h3>
          <a class="service-title-link" [routerLink]="['/servicios', servicio().id]">{{ servicio().titulo }}</a>
        </h3>
        <p class="service-desc">{{ servicio().descripcion }}</p>

        <div class="service-meta">
          <span class="service-worker-new">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
            {{ servicio().perfilNombre }}
          </span>
        </div>

        <div class="service-cobertura">
          <span class="service-cobertura-label">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            Cobertura:
          </span>
          @if (comunasVisibles().length > 0) {
            @for (comuna of comunasVisibles(); track comuna.id) {
              <span class="cobertura-chip" [class.cobertura-chip-match]="comuna.id === comunaFiltrada()">
                {{ comuna.nombre }}
              </span>
            }
            @if (comunasRestantes() > 0) {
              <button
                type="button"
                class="cobertura-chip cobertura-chip-mas"
                [attr.aria-expanded]="mostrarTodas()"
                [attr.aria-controls]="'cobertura-extra-' + servicio().id"
                [attr.aria-label]="mostrarTodas()
                  ? 'Mostrar menos comunas'
                  : 'Mostrar ' + comunasRestantes() + (comunasRestantes() === 1 ? ' comuna más' : ' comunas más')"
                (click)="mostrarTodas.set(!mostrarTodas())"
              >
                {{ mostrarTodas() ? '−' : '+' + comunasRestantes() }}
              </button>
            }
            <span
              class="cobertura-extra"
              [id]="'cobertura-extra-' + servicio().id"
              [hidden]="!mostrarTodas()"
            >
              @for (comuna of comunasRestantesLista(); track comuna.id) {
                <span class="cobertura-chip">{{ comuna.nombre }}</span>
              }
            </span>
          } @else {
            <span class="cobertura-vacia">Cobertura no especificada</span>
          }
        </div>

        <div class="service-footer-new">
          <div class="service-price-new">
            @if (etiquetaPrecio(); as etiqueta) {
              <span class="price-label">{{ etiqueta }}</span>
            }
            <span class="price-value">{{ servicio().precioMin | precioRango: servicio().precioMax : servicio().moneda }}</span>
          </div>
          <span class="service-ver-link" aria-hidden="true">Ver detalle</span>
        </div>
      </div>
    </article>
  `,
})
export class ServicioCard {
  readonly servicio = input.required<ServicioResumen>();
  readonly comunaFiltrada = input<number | null>(null);
  readonly categoriaFiltrada = input<string | null>(null);

  readonly mostrarCategoria = computed(() => {
    const filtrada = this.categoriaFiltrada();
    if (!filtrada) {
      return true;
    }
    const categoria = this.servicio().categoria;
    const buscada = filtrada.toLowerCase();
    return !(
      categoria.slug === filtrada ||
      categoria.slug.toLowerCase() === buscada ||
      String(categoria.id) === filtrada
    );
  });

  private readonly comunasOrdenadas = computed(() => {
    const comunas = this.servicio().comunas;
    const filtrada = this.comunaFiltrada();
    if (filtrada === null) {
      return comunas;
    }
    const match = comunas.find((c) => c.id === filtrada);
    if (!match) {
      return comunas;
    }
    return [match, ...comunas.filter((c) => c.id !== filtrada)];
  });

  readonly comunasVisibles = computed(() => this.comunasOrdenadas().slice(0, 3));

  readonly comunasRestantes = computed(
    () => this.comunasOrdenadas().length - this.comunasVisibles().length,
  );

  readonly comunasRestantesLista = computed(() =>
    this.comunasOrdenadas().slice(this.comunasVisibles().length),
  );

  readonly mostrarTodas = signal(false);

  readonly etiquetaPrecio = computed(() => {
    const s = this.servicio();
    return s.precioMin == null && s.precioMax == null ? '' : 'Tarifa estimada';
  });
}
