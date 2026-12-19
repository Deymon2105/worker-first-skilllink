import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { mensajeDeError, rutaInterna } from '../../core/problem';
import { ToastService } from '../../core/toast.service';

@Component({
  selector: 'app-login',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="auth-page">
      <div class="auth-card">
        <a routerLink="/" class="logo auth-logo">
          <img class="logo-icon" src="/logo-skilllink.svg" alt="" aria-hidden="true" width="38" height="38" />
          <span>SkillLink</span>
        </a>

        <h1>Inicia sesión</h1>
        <p class="auth-subtitulo">Vuelve a tus servicios, solicitudes y perfil.</p>

        <form [formGroup]="form" (ngSubmit)="enviar()" novalidate autocomplete="off">
          @if (error()) {
            <div class="alerta alerta-error" role="alert">{{ error() }}</div>
          }

          <div class="form-group">
            <label for="email">Correo electrónico <span class="required">*</span></label>
            <input
              id="email"
              type="email"
              class="form-control"
              formControlName="email"
              autocomplete="off"
              placeholder="tu@correo.cl"
            />
            @if (form.controls.email.touched && form.controls.email.invalid) {
              <span class="error-campo">Ingresa un correo válido.</span>
            }
          </div>

          <div class="form-group">
            <label for="password">Contraseña <span class="required">*</span></label>
            <input
              id="password"
              type="password"
              class="form-control"
              formControlName="password"
              autocomplete="new-password"
              placeholder="Tu contraseña"
            />
            @if (form.controls.password.touched && form.controls.password.invalid) {
              <span class="error-campo">La contraseña es obligatoria.</span>
            }
          </div>

          <button type="submit" class="btn btn-primary btn-block" [disabled]="enviando()">
            {{ enviando() ? 'Ingresando…' : 'Ingresar' }}
          </button>
        </form>

        <p class="auth-pie">
          ¿No tienes cuenta?
          <a [routerLink]="['/registro']" [queryParams]="queryRetorno()">Crear cuenta</a>
        </p>
      </div>
    </section>
  `,
})
export class LoginPage {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly toast = inject(ToastService);

  readonly enviando = signal(false);
  readonly error = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  queryRetorno(): Record<string, string> {
    const retorno = this.route.snapshot.queryParamMap.get('retorno');
    return retorno ? { retorno } : {};
  }

  enviar(): void {
    this.error.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.enviando.set(true);
    this.auth
      .iniciarSesion(this.form.getRawValue())
      .pipe(finalize(() => this.enviando.set(false)))
      .subscribe({
        next: (usuario) => {
          this.toast.exito(`Bienvenido de vuelta, ${usuario.nombres}`);
          const destino = rutaInterna(
            this.route.snapshot.queryParamMap.get('retorno'),
            '/panel',
          );
          this.router.navigateByUrl(destino);
        },
        error: (err) =>
          this.error.set(mensajeDeError(err, 'Correo o contraseña incorrectos')),
      });
  }
}
