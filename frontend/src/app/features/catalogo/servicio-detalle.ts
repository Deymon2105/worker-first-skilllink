import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { catchError, map, of, switchMap, tap } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { AuthService } from '../../core/auth/auth.service';
import { ServicioDetalle } from '../../core/models';
import { mensajeDeError } from '../../core/problem';
import { ServicioService } from '../../core/services/servicio.service';
import { ToastService } from '../../core/toast.service';
import { PrecioRangoPipe } from '../../shared/precio-rango.pipe';

@Component({
  selector: 'app-servicio-detalle',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, DatePipe, PrecioRangoPipe],
  template: `
    <section class="page">
      <div class="container">
        @if (cargando()) {
          <div class="loading-center"><span class="spinner"></span></div>
        } @else if (noEncontrado()) {
          <div class="empty-state">
            <h3>Servicio no encontrado</h3>
            <p>Puede que haya sido dado de baja o el enlace sea incorrecto.</p>
            <a routerLink="/servicios" class="btn btn-primary">Volver al catálogo</a>
          </div>
        } @else if (error()) {
          <div class="empty-state">
            <h3>No pudimos cargar el servicio</h3>
            <p>{{ error() }}</p>
            <a routerLink="/servicios" class="btn btn-secondary">Volver al catálogo</a>
          </div>
        } @else if (servicio(); as s) {
          <div class="breadcrumb">
            <a routerLink="/">Inicio</a>
            <span>/</span>
            <a routerLink="/servicios">Servicios</a>
            <span>/</span>
            <span>{{ s.titulo }}</span>
          </div>

          <div class="detalle-layout">
            <div class="detalle-principal">
              <span class="service-category-badge">{{ s.categoria.nombre }}</span>
              <h1>{{ s.titulo }}</h1>
              <p class="detalle-precio">{{ s.precioMin | precioRango: s.precioMax : s.moneda }}</p>
              <p class="texto-suave detalle-fecha">Publicado el {{ s.createdAt | date: 'dd/MM/yyyy' }}</p>

              <div class="detalle-bloque">
                <h2>Descripción del servicio</h2>
                <p class="detalle-texto">{{ s.descripcion }}</p>
              </div>

              <div class="detalle-bloque">
                <h2>Sobre el profesional</h2>
                <p class="detalle-texto">
                  {{ s.perfil.descripcion || 'Este profesional todavía no agregó una descripción.' }}
                </p>
                @if (s.perfil.resumenCv) {
                  <p class="detalle-texto">{{ s.perfil.resumenCv }}</p>
                }
              </div>

              @if (s.perfil.certificaciones.length > 0) {
                <div class="detalle-bloque">
                  <h2>Certificaciones</h2>
                  <div class="cert-lista">
                    @for (cert of s.perfil.certificaciones; track cert.id) {
                      <div class="cert-item">
                        <div class="cert-icon">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                            <circle cx="12" cy="8" r="6" />
                            <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
                          </svg>
                        </div>
                        <div class="cert-info">
                          <h4>{{ cert.nombre }}</h4>
                          <p>{{ cert.entidadEmisora }} · {{ cert.fechaEmision | date: 'yyyy' }}</p>
                        </div>
                      </div>
                    }
                  </div>
                </div>
              }
            </div>

            <aside class="detalle-aside">
              <div class="proveedor-card">
                <div class="proveedor-cabecera">
                  <div class="perfil-avatar-mini">{{ inicialPerfil() }}</div>
                  <div class="proveedor-datos">
                    <h3>{{ s.perfil.nombres }} {{ s.perfil.apellidoPaterno }}</h3>
                    <a [routerLink]="['/perfil', s.perfil.username]">&#64;{{ s.perfil.username }}</a>
                  </div>
                </div>

                @if (s.perfil.experienciaAnios !== null) {
                  <p class="proveedor-meta">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                      <rect x="3" y="4" width="18" height="18" rx="2" />
                      <line x1="16" y1="2" x2="16" y2="6" />
                      <line x1="8" y1="2" x2="8" y2="6" />
                      <line x1="3" y1="10" x2="21" y2="10" />
                    </svg>
                    {{ s.perfil.experienciaAnios }} años de experiencia
                  </p>
                }

                @if (s.perfil.comunas.length > 0) {
                  <div class="proveedor-comunas">
                    <span class="etiqueta">Cobertura</span>
                    <div class="chips">
                      @for (comuna of s.perfil.comunas; track comuna.id) {
                        <span class="chip">{{ comuna.nombre }}</span>
                      }
                    </div>
                  </div>
                }

                <a class="btn btn-secondary btn-block" [routerLink]="['/perfil', s.perfil.username]">
                  Ver perfil completo
                </a>
              </div>

              @if (esPropio()) {
                <div class="contacto-card">
                  <h3>Este es tu servicio</h3>
                  <p class="texto-suave">Edítalo o pausa su publicación desde tu panel.</p>
                  <a class="btn btn-primary btn-block" routerLink="/panel/servicios">Ir a mis servicios</a>
                </div>
              } @else {
                <div class="contacto-card">
                  <h3>Solicitar contacto</h3>

                  @if (enviada()) {
                    <div class="alerta alerta-exito">
                      Solicitud enviada. Cuando el profesional la acepte, verás sus datos
                      en <strong>Solicitudes</strong>.
                    </div>
                    <a class="btn btn-secondary btn-block" routerLink="/panel/solicitudes">Ver mis solicitudes</a>
                  } @else if (!auth.autenticado()) {
                    <p class="texto-suave">
                      Inicia sesión para enviar una solicitud. Tus datos de contacto solo
                      se comparten si la aceptan.
                    </p>
                    <a
                      class="btn btn-primary btn-block"
                      [routerLink]="['/login']"
                      [queryParams]="{ retorno: '/servicios/' + s.id }"
                    >
                      Iniciar sesión
                    </a>
                  } @else if (!mostrarFormulario()) {
                    <p class="texto-suave">
                      Cuéntale qué necesitas. El profesional decide si acepta y recién
                      entonces se comparten los datos de contacto.
                    </p>
                    <button type="button" class="btn btn-primary btn-block" (click)="mostrarFormulario.set(true)">
                      Escribir solicitud
                    </button>
                  } @else {
                    <label for="mensaje" class="etiqueta">Mensaje</label>
                    <textarea
                      id="mensaje"
                      class="form-control"
                      rows="4"
                      [value]="mensaje()"
                      (input)="mensaje.set($any($event.target).value)"
                      placeholder="Hola, necesito un servicio de…"
                    ></textarea>
                    @if (mensaje().trim().length === 0) {
                      <span class="error-campo">Escribe un mensaje.</span>
                    }
                    <div class="contacto-acciones">
                      <button
                        type="button"
                        class="btn btn-primary"
                        [disabled]="enviando() || mensaje().trim().length === 0"
                        (click)="enviarSolicitud(s.id)"
                      >
                        {{ enviando() ? 'Enviando…' : 'Enviar solicitud' }}
                      </button>
                      <button type="button" class="btn btn-secondary" (click)="mostrarFormulario.set(false)">
                        Cancelar
                      </button>
                    </div>
                  }
                </div>
              }
            </aside>
          </div>
        }
      </div>
    </section>
  `,
})
export class ServicioDetallePage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly servicioService = inject(ServicioService);
  private readonly toast = inject(ToastService);
  readonly auth = inject(AuthService);

  readonly servicio = signal<ServicioDetalle | null>(null);
  readonly cargando = signal(true);
  readonly noEncontrado = signal(false);
  readonly error = signal<string | null>(null);

  readonly mostrarFormulario = signal(false);
  readonly mensaje = signal('');
  readonly enviando = signal(false);
  readonly enviada = signal(false);

  readonly esPropio = computed(() => {
    const servicio = this.servicio();
    const usuario = this.auth.usuario();
    return !!servicio && !!usuario && servicio.perfil.username === usuario.username;
  });

  readonly inicialPerfil = computed(() =>
    (this.servicio()?.perfil.nombres ?? '?').charAt(0).toUpperCase(),
  );

  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        tap(() => {
          this.cargando.set(true);
          this.noEncontrado.set(false);
          this.error.set(null);
        }),
        switchMap((params) => {
          const id = Number(params.get('id'));
          return this.servicioService.detalle(id).pipe(
            map((servicio) => ({ ok: true as const, servicio, status: 200 })),
            catchError((err: HttpErrorResponse) =>
              of({ ok: false as const, servicio: null, status: err.status }),
            ),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((respuesta) => {
        this.cargando.set(false);
        if (respuesta.ok) {
          this.servicio.set(respuesta.servicio);
          return;
        }
        if (respuesta.status === 404) {
          this.noEncontrado.set(true);
        } else {
          this.error.set('Ocurrió un error al cargar el servicio.');
        }
      });
  }

  enviarSolicitud(servicioId: number): void {
    const mensaje = this.mensaje().trim();
    if (!mensaje) {
      return;
    }
    this.enviando.set(true);
    this.servicioService
      .solicitarContacto(servicioId, mensaje)
      .pipe(finalize(() => this.enviando.set(false)))
      .subscribe({
        next: () => {
          this.enviada.set(true);
          this.mostrarFormulario.set(false);
          this.mensaje.set('');
          this.toast.exito('Solicitud enviada. Te avisaremos cuando sea respondida.');
        },
        error: (err) => {
          this.toast.error(mensajeDeError(err, 'No se pudo enviar la solicitud'));
          if ((err as HttpErrorResponse).status === 409) {
            this.enviada.set(true);
            this.mostrarFormulario.set(false);
          }
        },
      });
  }
}
