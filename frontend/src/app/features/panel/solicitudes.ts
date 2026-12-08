import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize, forkJoin } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { EstadoSolicitud, Solicitud } from '../../core/models';
import { mensajeDeError } from '../../core/problem';
import { SolicitudService } from '../../core/services/solicitud.service';
import { ToastService } from '../../core/toast.service';

@Component({
  selector: 'app-solicitudes',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, DatePipe],
  template: `
    <div class="panel-seccion">
      <div class="panel-seccion-cabecera">
        <div>
          <h2>Solicitudes de contacto</h2>
          <p class="texto-suave">
            Al aceptar una solicitud, ambas partes reciben los datos de contacto de la otra.
          </p>
        </div>
      </div>

      <div class="tabs-solicitudes">
        <button type="button" [class.activo]="tab() === 'recibidas'" (click)="tab.set('recibidas')">
          Recibidas ({{ recibidas().length }})
        </button>
        <button type="button" [class.activo]="tab() === 'enviadas'" (click)="tab.set('enviadas')">
          Enviadas ({{ enviadas().length }})
        </button>
      </div>

      @if (cargando()) {
        <div class="loading-center"><span class="spinner"></span></div>
      } @else if (fallo()) {
        <div class="empty-state">
          <h3>No pudimos cargar las solicitudes</h3>
          <button type="button" class="btn btn-primary" (click)="cargar()">Reintentar</button>
        </div>
      } @else if (tab() === 'recibidas' && !auth.tienePerfil()) {
        <div class="empty-state">
          <h3>Necesitas un perfil para recibir solicitudes</h3>
          <p>Crea tu perfil de trabajador y publica un servicio.</p>
          <a routerLink="/panel/perfil" class="btn btn-primary">Crear perfil</a>
        </div>
      } @else if (actuales().length === 0) {
        <div class="empty-state">
          <h3>
            {{ tab() === 'recibidas' ? 'No tienes solicitudes recibidas' : 'No has enviado solicitudes' }}
          </h3>
          <p>
            {{ tab() === 'recibidas'
              ? 'Cuando alguien esté interesado en tus servicios, aparecerá aquí.'
              : 'Explora el catálogo y contacta al profesional que necesitas.' }}
          </p>
          <a routerLink="/servicios" class="btn btn-primary">Explorar servicios</a>
        </div>
      } @else {
        <div class="solicitudes-lista">
          @for (solicitud of actuales(); track solicitud.id) {
            <article class="solicitud-card">
              <div class="solicitud-cabecera">
                <div>
                  <span
                    class="state-badge"
                    [class.state-pendiente]="solicitud.estado === 'PENDIENTE'"
                    [class.state-aceptada]="solicitud.estado === 'ACEPTADA'"
                    [class.state-rechazada]="solicitud.estado === 'RECHAZADA'"
                  >
                    {{ etiquetaEstado(solicitud.estado) }}
                  </span>
                  <h3>{{ solicitud.servicioTitulo }}</h3>
                  <p class="texto-suave">
                    @if (solicitud.soySolicitante) {
                      Solicitaste contacto
                    } @else {
                      De {{ solicitud.solicitanteNombre }}
                    }
                    · {{ solicitud.createdAt | date: 'dd/MM/yyyy HH:mm' }}
                  </p>
                </div>
                <a
                  class="btn btn-sm btn-secondary"
                  [routerLink]="['/servicios', solicitud.servicioId]"
                >
                  Ver servicio
                </a>
              </div>

              <p class="solicitud-mensaje">{{ solicitud.mensaje }}</p>

              @if (solicitud.contacto) {
                <div class="contacto-revelado">
                  <span class="etiqueta">Datos de contacto</span>
                  <p>
                    <strong>{{ solicitud.contacto.nombres }} {{ solicitud.contacto.apellidoPaterno }}</strong>
                  </p>
                  <p>
                    Correo:
                    <a [href]="'mailto:' + solicitud.contacto.email">{{ solicitud.contacto.email }}</a>
                  </p>
                  @if (solicitud.contacto.telefono) {
                    <p>Teléfono: {{ solicitud.contacto.telefono }}</p>
                  }
                  @if (solicitud.contacto.username) {
                    <p>
                      Perfil:
                      <a [routerLink]="['/perfil', solicitud.contacto.username]">
                        &#64;{{ solicitud.contacto.username }}
                      </a>
                    </p>
                  }
                </div>
              }

              @if (!solicitud.soySolicitante && solicitud.estado === 'PENDIENTE') {
                <div class="solicitud-acciones">
                  <button
                    type="button"
                    class="btn btn-sm btn-primary"
                    [disabled]="procesando() === solicitud.id"
                    (click)="responder(solicitud, 'ACEPTADA')"
                  >
                    Aceptar y compartir contacto
                  </button>
                  <button
                    type="button"
                    class="btn btn-sm btn-outline-danger"
                    [disabled]="procesando() === solicitud.id"
                    (click)="responder(solicitud, 'RECHAZADA')"
                  >
                    Rechazar
                  </button>
                </div>
              }
            </article>
          }
        </div>
      }
    </div>
  `,
})
export class SolicitudesPage implements OnInit {
  private readonly solicitudService = inject(SolicitudService);
  private readonly toast = inject(ToastService);
  readonly auth = inject(AuthService);

  readonly tab = signal<'recibidas' | 'enviadas'>('recibidas');
  readonly recibidas = signal<Solicitud[]>([]);
  readonly enviadas = signal<Solicitud[]>([]);
  readonly cargando = signal(true);
  readonly fallo = signal(false);
  readonly procesando = signal<number | null>(null);

  readonly actuales = computed(() =>
    this.tab() === 'recibidas' ? this.recibidas() : this.enviadas(),
  );

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.fallo.set(false);
    forkJoin({
      recibidas: this.solicitudService.recibidas(),
      enviadas: this.solicitudService.enviadas(),
    })
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: ({ recibidas, enviadas }) => {
          this.recibidas.set(recibidas);
          this.enviadas.set(enviadas);
        },
        error: () => this.fallo.set(true),
      });
  }

  responder(solicitud: Solicitud, estado: 'ACEPTADA' | 'RECHAZADA'): void {
    this.procesando.set(solicitud.id);
    this.solicitudService
      .responder(solicitud.id, estado)
      .pipe(finalize(() => this.procesando.set(null)))
      .subscribe({
        next: (actualizada) => {
          this.recibidas.update((lista) =>
            lista.map((item) => (item.id === actualizada.id ? actualizada : item)),
          );
          this.toast.exito(
            estado === 'ACEPTADA'
              ? 'Solicitud aceptada. Los datos de contacto ya son visibles.'
              : 'Solicitud rechazada.',
          );
        },
        error: (err) => this.toast.error(mensajeDeError(err, 'No se pudo responder la solicitud')),
      });
  }

  etiquetaEstado(estado: EstadoSolicitud): string {
    switch (estado) {
      case 'PENDIENTE':
        return 'Pendiente';
      case 'ACEPTADA':
        return 'Aceptada';
      case 'RECHAZADA':
        return 'Rechazada';
    }
  }
}
