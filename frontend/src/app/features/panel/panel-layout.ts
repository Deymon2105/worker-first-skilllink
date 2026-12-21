import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-panel-layout',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <section class="page">
      <div class="container">
        <div class="panel-encabezado">
          <div>
            <span class="panel-eyebrow">Mi panel</span>
            <h1>Hola, {{ auth.usuario()?.nombres }}</h1>
            <p class="texto-suave">
              Gestiona tu perfil, tus servicios y las solicitudes de contacto.
            </p>
          </div>
          @if (auth.tienePerfil()) {
            <a routerLink="/panel/servicios/nuevo" class="btn btn-primary">+ Publicar servicio</a>
          }
        </div>

        <nav class="panel-tabs" aria-label="Secciones del panel">
          <a routerLink="/panel/servicios" routerLinkActive="activo">Mis servicios</a>
          <a routerLink="/panel/solicitudes" routerLinkActive="activo">Solicitudes</a>
          <a routerLink="/panel/perfil" routerLinkActive="activo">
            {{ auth.tienePerfil() ? 'Mi perfil' : 'Crear perfil' }}
          </a>
          @if (auth.esAdmin()) {
            <a routerLink="/panel/admin" routerLinkActive="activo">Admin</a>
          }
        </nav>

        <router-outlet />
      </div>
    </section>
  `,
})
export class PanelLayout {
  readonly auth = inject(AuthService);
}
