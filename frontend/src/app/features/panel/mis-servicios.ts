import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { ActualizarServicioRequest, ServicioResumen } from '../../core/models';
import { mensajeDeError } from '../../core/problem';
import { ServicioService } from '../../core/services/servicio.service';
import { ToastService } from '../../core/toast.service';
import { IconoCategoria } from '../../shared/icono-categoria';
import { PrecioRangoPipe } from '../../shared/precio-rango.pipe';

@Component({
  selector: 'app-mis-servicios',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, IconoCategoria, PrecioRangoPipe],
  template: `
    <div class="panel-seccion">
      <div class="panel-seccion-cabecera">
        <div>
          <h2>Mis servicios</h2>
          <p class="texto-suave">
            Los servicios pausados no aparecen en el catálogo, pero conservan su historial.
          </p>
        </div>
        <a routerLink="/panel/servicios/nuevo" class="btn btn-primary btn-sm">+ Nuevo servicio</a>
      </div>

      @if (cargando()) {
        <div class="loading-center"><span class="spinner"></span></div>
      } @else if (fallo()) {
        <div class="empty-state">
          <h3>No pudimos cargar tus servicios</h3>
          <button type="button" class="btn btn-primary" (click)="cargar()">Reintentar</button>
        </div>
      } @else if (servicios().length === 0) {
        <div class="empty-state">
          <h3>Aún no publicas servicios</h3>
          <p>Publica tu primer servicio para aparecer en el catálogo.</p>
          <a routerLink="/panel/servicios/nuevo" class="btn btn-primary">Publicar servicio</a>
        </div>
      } @else {
        <div class="services-list">
          @for (servicio of servicios(); track servicio.id) {
            <article class="service-card-horizontal" [class.servicio-inactivo]="!servicio.activo">
              <div class="service-img-horizontal">
                <app-icono-categoria [slug]="servicio.categoria.slug" />
              </div>

              <div class="service-content-horizontal">
                <div class="service-header-horizontal">
                  <div>
                    <span class="service-category-badge">{{ servicio.categoria.nombre }}</span>
                    <span class="state-badge" [class.state-aceptada]="servicio.activo" [class.state-pausado]="!servicio.activo">
                      {{ servicio.activo ? 'Publicado' : 'Pausado' }}
                    </span>
                    <h3>{{ servicio.titulo }}</h3>
                  </div>
                  <div class="service-price-horizontal">
                    <span class="price-value">
                      {{ servicio.precioMin | precioRango: servicio.precioMax : servicio.moneda }}
                    </span>
                    <span class="price-type">Rango estimado</span>
                  </div>
                </div>

                <p class="service-desc-horizontal">{{ servicio.descripcion }}</p>

                <div class="service-actions">
                  <a class="btn btn-sm btn-secondary" [routerLink]="['/panel/servicios', servicio.id, 'editar']">
                    Editar
                  </a>
                  <button
                    type="button"
                    class="btn btn-sm btn-secondary"
                    [disabled]="procesando() === servicio.id"
                    (click)="alternarActivo(servicio)"
                  >
                    {{ servicio.activo ? 'Pausar' : 'Reactivar' }}
                  </button>
                  @if (servicio.activo) {
                    <button
                      type="button"
                      class="btn btn-sm btn-outline-danger"
                      [disabled]="procesando() === servicio.id"
                      (click)="darDeBaja(servicio)"
                    >
                      Dar de baja
                    </button>
                  }
                </div>
              </div>
            </article>
          }
        </div>
      }
    </div>
  `,
})
export class MisServiciosPage implements OnInit {
  private readonly servicioService = inject(ServicioService);
  private readonly toast = inject(ToastService);

  readonly servicios = signal<ServicioResumen[]>([]);
  readonly cargando = signal(true);
  readonly fallo = signal(false);
  readonly procesando = signal<number | null>(null);

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.fallo.set(false);
    this.servicioService
      .mios()
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: (servicios) => this.servicios.set(servicios),
        error: () => this.fallo.set(true),
      });
  }

  alternarActivo(servicio: ServicioResumen): void {
    const request: ActualizarServicioRequest = {
      categoriaId: servicio.categoria.id,
      titulo: servicio.titulo,
      descripcion: servicio.descripcion,
      precioMin: servicio.precioMin,
      precioMax: servicio.precioMax,
      imagenUrl: servicio.imagenUrl,
      activo: !servicio.activo,
    };

    this.procesando.set(servicio.id);
    this.servicioService
      .actualizar(servicio.id, request)
      .pipe(finalize(() => this.procesando.set(null)))
      .subscribe({
        next: (actualizado) => {
          this.servicios.update((lista) =>
            lista.map((item) =>
              item.id === actualizado.id ? { ...item, activo: actualizado.activo } : item,
            ),
          );
          this.toast.exito(
            actualizado.activo ? 'Servicio reactivado' : 'Servicio pausado',
          );
        },
        error: (err) => this.toast.error(mensajeDeError(err)),
      });
  }

  darDeBaja(servicio: ServicioResumen): void {
    const confirmado = confirm(
      `¿Dar de baja "${servicio.titulo}"? Dejará de aparecer en el catálogo y conservará el historial de solicitudes.`,
    );
    if (!confirmado) {
      return;
    }
    this.procesando.set(servicio.id);
    this.servicioService
      .eliminar(servicio.id)
      .pipe(finalize(() => this.procesando.set(null)))
      .subscribe({
        next: () => {
          this.servicios.update((lista) =>
            lista.map((item) => (item.id === servicio.id ? { ...item, activo: false } : item)),
          );
          this.toast.info('Servicio dado de baja. Puedes reactivarlo cuando quieras.');
        },
        error: (err) => this.toast.error(mensajeDeError(err)),
      });
  }
}
