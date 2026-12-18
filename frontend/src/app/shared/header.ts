import { ChangeDetectionStrategy, Component, computed, HostListener, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../core/auth/auth.service';

@Component({
  selector: 'app-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="header">
      <div class="container">
        <a routerLink="/" class="logo" (click)="cerrarTodo()">
          <img class="logo-icon" src="/logo-skilllink.svg" alt="" aria-hidden="true" width="38" height="38" />
          <span>SkillLink</span>
        </a>

        <nav class="nav-links" [class.open]="menuMovil()">
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }" (click)="cerrarTodo()">Inicio</a>
          <a routerLink="/categorias" routerLinkActive="active" (click)="cerrarTodo()">Categorías</a>
          <a routerLink="/servicios" routerLinkActive="active" (click)="cerrarTodo()">Servicios</a>

          @if (auth.autenticado()) {
            @if (auth.tienePerfil()) {
              <a routerLink="/panel/servicios" routerLinkActive="active" (click)="cerrarTodo()">Mis servicios</a>
              <a routerLink="/panel/solicitudes" routerLinkActive="active" (click)="cerrarTodo()">Solicitudes</a>
            } @else {
              <a routerLink="/panel/perfil" routerLinkActive="active" (click)="cerrarTodo()">Ofrecer servicios</a>
            }
          } @else {
            <a class="solo-movil" routerLink="/login" routerLinkActive="active" (click)="cerrarTodo()">Ingresar</a>
            <a routerLink="/registro" routerLinkActive="active" (click)="cerrarTodo()">Ofrecer servicios</a>
          }
        </nav>

        <div class="header-acciones">
          @if (auth.autenticado()) {
            <div class="usuario-menu">
              <button type="button" class="usuario-btn" (click)="alternarMenu($event)" [attr.aria-expanded]="menuAbierto()">
                <span class="avatar-mini">{{ inicial() }}</span>
                <span class="usuario-nombre">{{ auth.usuario()!.nombres }}</span>
                <span class="chevron" [class.abierto]="menuAbierto()">▾</span>
              </button>

              @if (menuAbierto()) {
                <div class="dropdown">
                  <div class="dropdown-cabecera">
                    <strong>{{ auth.usuario()!.nombres }} {{ auth.usuario()!.apellidoPaterno }}</strong>
                    <span>{{ auth.usuario()!.email }}</span>
                  </div>
                  <a routerLink="/panel" (click)="cerrarTodo()">Mi panel</a>
                  <a routerLink="/panel/perfil" (click)="cerrarTodo()">
                    {{ auth.tienePerfil() ? 'Editar mi perfil' : 'Crear perfil de trabajador' }}
                  </a>
                  @if (auth.usuario()!.username) {
                    <a [routerLink]="['/perfil', auth.usuario()!.username]" (click)="cerrarTodo()">Ver perfil público</a>
                  }
                  <button type="button" class="dropdown-salir" (click)="salir()">Cerrar sesión</button>
                </div>
              }
            </div>
          } @else {
            <a routerLink="/login" class="btn btn-secondary btn-sm" (click)="cerrarTodo()">Ingresar</a>
            <a routerLink="/registro" class="btn btn-primary btn-sm" (click)="cerrarTodo()">Crear cuenta</a>
          }

          <button type="button" class="menu-toggle" (click)="alternarMenuMovil()" aria-label="Abrir menú">
            <span></span><span></span><span></span>
          </button>
        </div>
      </div>
    </header>
  `,
  styles: [
    `
      .header-acciones {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .avatar-mini {
        width: 32px;
        height: 32px;
        border-radius: 50%;
        background: var(--accent);
        color: #fff;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-weight: 700;
        font-size: 0.9rem;
      }
      .usuario-menu {
        position: relative;
      }
      .usuario-btn {
        display: flex;
        align-items: center;
        gap: 8px;
        background: transparent;
        color: var(--text-primary);
        padding: 6px 8px;
        border-radius: var(--radius-sm);
        border: 1px solid transparent;
      }
      .usuario-btn:hover {
        border-color: var(--border-light);
      }
      .usuario-nombre {
        font-size: 0.9rem;
        font-weight: 600;
      }
      .chevron {
        color: var(--text-muted);
        font-size: 0.75rem;
        transition: transform var(--transition);
      }
      .chevron.abierto {
        transform: rotate(180deg);
      }
      .dropdown {
        position: absolute;
        right: 0;
        top: calc(100% + 10px);
        min-width: 230px;
        background: var(--bg-card);
        border: 1px solid var(--border);
        border-radius: var(--radius-md);
        box-shadow: var(--shadow-lg);
        padding: 8px;
        display: flex;
        flex-direction: column;
        z-index: 1100;
      }
      .dropdown-cabecera {
        display: flex;
        flex-direction: column;
        padding: 10px 12px 12px;
        border-bottom: 1px solid var(--border);
        margin-bottom: 6px;
      }
      .dropdown-cabecera strong {
        font-size: 0.9rem;
      }
      .dropdown-cabecera span {
        font-size: 0.78rem;
        color: var(--text-muted);
      }
      .dropdown a,
      .dropdown-salir {
        text-align: left;
        padding: 10px 12px;
        border-radius: 6px;
        font-size: 0.88rem;
        color: var(--text-secondary);
        background: transparent;
        width: 100%;
      }
      .dropdown a:hover {
        background: var(--bg-primary);
        color: var(--accent);
      }
      .dropdown-salir {
        color: #b91c1c;
        border-top: 1px solid var(--border);
        margin-top: 4px;
        border-radius: 0 0 6px 6px;
      }
      .dropdown-salir:hover {
        background: #fef2f2;
      }
      @media (max-width: 900px) {
        .usuario-nombre {
          display: none;
        }
      }
      .solo-movil {
        display: none;
      }
      @media (max-width: 768px) {
        .nav-links.open {
          display: flex;
        }
        .solo-movil {
          display: block;
        }
        .header-acciones .btn {
          display: none;
        }
      }
    `,
  ],
})
export class Header {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly menuAbierto = signal(false);
  readonly menuMovil = signal(false);
  readonly inicial = computed(() =>
    (this.auth.usuario()?.nombres ?? '?').charAt(0).toUpperCase(),
  );

  @HostListener('document:click', ['$event'])
  alClickDocumento(evento: MouseEvent): void {
    if (!this.menuAbierto()) {
      return;
    }
    const objetivo = evento.target as HTMLElement | null;
    if (!objetivo?.closest('.usuario-menu')) {
      this.menuAbierto.set(false);
    }
  }

  alternarMenu(evento: MouseEvent): void {
    evento.stopPropagation();
    this.menuAbierto.update((abierto) => !abierto);
  }

  alternarMenuMovil(): void {
    this.menuMovil.update((abierto) => !abierto);
  }

  cerrarTodo(): void {
    this.menuAbierto.set(false);
    this.menuMovil.set(false);
  }

  salir(): void {
    this.auth.cerrarSesion().subscribe(() => {
      this.cerrarTodo();
      this.router.navigateByUrl('/');
    });
  }
}
