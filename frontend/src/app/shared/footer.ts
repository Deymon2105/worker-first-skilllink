import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <footer class="footer">
      <div class="container">
        <div class="footer-grid">
          <div class="footer-brand">
            <a routerLink="/" class="logo">
              <img class="logo-icon" src="/logo-skilllink.svg" alt="" aria-hidden="true" width="38" height="38" />
              <span>SkillLink</span>
            </a>
            <p>
              Conectamos talento local con quienes necesitan servicios reales.
              Perfiles verificables, contacto con consentimiento y cero intermediarios.
            </p>
          </div>

          <div>
            <h4 class="footer-heading">Explorar</h4>
            <div class="footer-enlaces">
              <a routerLink="/servicios">Servicios</a>
              <a routerLink="/categorias">Categorías</a>
              <a routerLink="/registro">Crear cuenta</a>
            </div>
          </div>

          <div>
            <h4 class="footer-heading">Para profesionales</h4>
            <div class="footer-enlaces">
              <a routerLink="/panel/perfil">Crear perfil</a>
              <a routerLink="/panel/servicios">Publicar un servicio</a>
              <a routerLink="/panel/solicitudes">Ver solicitudes</a>
            </div>
          </div>
        </div>

        <div class="footer-bottom">
          © {{ anio }} SkillLink. Todos los derechos reservados.
        </div>
      </div>
    </footer>
  `,
  styles: [
    `
      .footer-enlaces {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .footer-enlaces a {
        color: var(--text-secondary);
        font-size: 0.88rem;
      }
      .footer-enlaces a:hover {
        color: var(--accent);
      }
    `,
  ],
})
export class Footer {
  readonly anio = new Date().getFullYear();
}
