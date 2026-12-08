import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-no-encontrado',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <section class="page">
      <div class="container">
        <div class="empty-state">
          <span class="error-codigo">404</span>
          <h3>No encontramos esta página</h3>
          <p>El enlace puede estar roto o la página ya no existe.</p>
          <div class="hero-buttons">
            <a routerLink="/" class="btn btn-primary">Ir al inicio</a>
            <a routerLink="/servicios" class="btn btn-secondary">Ver servicios</a>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class NoEncontradoPage {}
