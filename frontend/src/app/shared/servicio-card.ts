import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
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
      <a class="service-img-new" [routerLink]="['/servicios', servicio().id]">
        @if (servicio().imagenUrl) {
          <img [src]="servicio().imagenUrl" [alt]="servicio().titulo" loading="lazy" />
        } @else {
          <div class="service-img-placeholder">
            <app-icono-categoria [slug]="servicio().categoria.slug" />
          </div>
        }
      </a>

      <div class="service-body-new">
        <div class="service-header-row">
          <span class="service-category-badge">{{ servicio().categoria.nombre }}</span>
        </div>

        <h3>
          <a [routerLink]="['/servicios', servicio().id]">{{ servicio().titulo }}</a>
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
          @if (servicio().comunas.length > 0) {
            <span class="service-location">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              {{ comunasResumen() }}
            </span>
          }
        </div>

        <div class="service-footer-new">
          <div class="service-price-new">
            <span class="price-value">{{ servicio().precioMin | precioRango: servicio().precioMax : servicio().moneda }}</span>
          </div>
          <a class="btn btn-sm btn-outline" [routerLink]="['/servicios', servicio().id]">Ver detalle</a>
        </div>
      </div>
    </article>
  `,
})
export class ServicioCard {
  readonly servicio = input.required<ServicioResumen>();

  readonly comunasResumen = computed(() => {
    const comunas = this.servicio().comunas;
    if (comunas.length === 0) {
      return '';
    }
    const nombres = comunas.slice(0, 2).map((c) => c.nombre);
    const resto = comunas.length - nombres.length;
    return resto > 0 ? `${nombres.join(', ')} +${resto}` : nombres.join(', ');
  });
}
