import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, map, of, switchMap, tap } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { PerfilPagina } from '../../core/models';
import { PerfilService } from '../../core/services/perfil.service';
import { ServicioCard } from '../../shared/servicio-card';

@Component({
  selector: 'app-perfil-publico',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, ServicioCard],
  template: `
    <section class="page">
      <div class="container">
        @if (cargando()) {
          <div class="loading-center"><span class="spinner"></span></div>
        } @else if (noEncontrado()) {
          <div class="empty-state">
            <h3>Perfil no encontrado</h3>
            <p>El username no existe o el profesional eliminó su perfil.</p>
            <a routerLink="/servicios" class="btn btn-primary">Explorar servicios</a>
          </div>
        } @else if (pagina(); as p) {
          <div class="breadcrumb">
            <a routerLink="/">Inicio</a>
            <span>/</span>
            <a routerLink="/servicios">Servicios</a>
            <span>/</span>
            <span>{{ p.perfil.nombres }} {{ p.perfil.apellidoPaterno }}</span>
          </div>

          <header class="profile-header">
            <div class="profile-avatar">{{ inicial() }}</div>
            <div class="profile-info">
              <span class="profile-type-badge">Profesional</span>
              <h1>{{ p.perfil.nombres }} {{ p.perfil.apellidoPaterno }}</h1>
              <p class="profile-username">&#64;{{ p.perfil.username }}</p>
              <p class="profile-desc">
                {{ p.perfil.descripcion || 'Este profesional todavía no agregó una descripción.' }}
              </p>

              <div class="profile-meta">
                @if (p.perfil.experienciaAnios !== null) {
                  <span class="profile-meta-item">
                    <span class="meta-icon">★</span>
                    {{ p.perfil.experienciaAnios }} años de experiencia
                  </span>
                }
                @if (p.perfil.comunas.length > 0) {
                  <span class="profile-meta-item">
                    <span class="meta-icon">◎</span>
                    {{ p.perfil.comunas.length }} comunas de cobertura
                  </span>
                }
                <span class="profile-meta-item">
                  <span class="meta-icon">▤</span>
                  {{ p.servicios.length }} servicios publicados
                </span>
              </div>

              @if (esMio()) {
                <div class="profile-acciones-propias">
                  <a routerLink="/panel/perfil" class="btn btn-primary btn-sm">Editar mi perfil</a>
                  <a routerLink="/panel/servicios" class="btn btn-secondary btn-sm">Mis servicios</a>
                </div>
              }
            </div>
          </header>

          <div class="profile-layout">
            <div class="profile-main">
              @if (p.perfil.resumenCv) {
                <div class="profile-card">
                  <h2 class="card-title">Experiencia y enfoque</h2>
                  <p class="card-text">{{ p.perfil.resumenCv }}</p>
                </div>
              }

              <div class="published-services-section">
                <h2 class="section-title-left">Servicios publicados</h2>
                @if (p.servicios.length === 0) {
                  <div class="empty-state">
                    <h3>Sin servicios activos</h3>
                    <p>Este profesional no tiene servicios publicados por ahora.</p>
                  </div>
                } @else {
                  <div class="services-grid">
                    @for (servicio of p.servicios; track servicio.id) {
                      <app-servicio-card [servicio]="servicio" />
                    }
                  </div>
                }
              </div>
            </div>

            <aside class="profile-aside">
              <h3>Certificaciones</h3>
              @if (p.perfil.certificaciones.length === 0) {
                <p class="texto-suave">Sin certificaciones registradas.</p>
              } @else {
                @for (cert of p.perfil.certificaciones; track cert.id) {
                  <div class="cert-item">
                    <div class="cert-icon">✓</div>
                    <div class="cert-info">
                      <h4>{{ cert.nombre }}</h4>
                      <p>{{ cert.entidadEmisora }}</p>
                      <p>{{ cert.fechaEmision }}</p>
                    </div>
                  </div>
                }
              }

              <h3 class="aside-subtitulo">Comunas de cobertura</h3>
              <div class="chips">
                @for (comuna of p.perfil.comunas; track comuna.id) {
                  <span class="chip">{{ comuna.nombre }}</span>
                }
              </div>
            </aside>
          </div>
        }
      </div>
    </section>
  `,
})
export class PerfilPublicoPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly perfilService = inject(PerfilService);
  private readonly auth = inject(AuthService);

  readonly pagina = signal<PerfilPagina | null>(null);
  readonly cargando = signal(true);
  readonly noEncontrado = signal(false);

  readonly inicial = computed(() =>
    (this.pagina()?.perfil.nombres ?? '?').charAt(0).toUpperCase(),
  );

  readonly esMio = computed(() => {
    const pagina = this.pagina();
    return !!pagina && pagina.perfil.username === this.auth.usuario()?.username;
  });

  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        tap(() => {
          this.cargando.set(true);
          this.noEncontrado.set(false);
        }),
        switchMap((params) =>
          this.perfilService.publico(params.get('username') ?? '').pipe(
            map((pagina) => ({ ok: true as const, pagina })),
            catchError(() => of({ ok: false as const, pagina: null })),
          ),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((respuesta) => {
        this.cargando.set(false);
        if (respuesta.ok) {
          this.pagina.set(respuesta.pagina);
        } else {
          this.noEncontrado.set(true);
        }
      });
  }
}
