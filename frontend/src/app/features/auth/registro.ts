import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { RegistroRequest } from '../../core/models';
import { mensajeDeError, rutaInterna } from '../../core/problem';
import { ToastService } from '../../core/toast.service';

function clavesIguales(control: AbstractControl): ValidationErrors | null {
  const password = control.get('password')?.value;
  const confirmar = control.get('confirmarPassword')?.value;
  return password && confirmar && password !== confirmar ? { noCoinciden: true } : null;
}

@Component({
  selector: 'app-registro',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="auth-page">
      <div class="auth-card auth-card-ancha">
        <a routerLink="/" class="logo auth-logo">
          <img class="logo-icon" src="/logo-skilllink.svg" alt="" aria-hidden="true" width="38" height="38" />
          <span>SkillLink</span>
        </a>

        <h1>Crea tu cuenta</h1>
        <p class="auth-subtitulo">
          Contacta profesionales o crea tu perfil para ofrecer tus propios servicios.
        </p>

        <form [formGroup]="form" (ngSubmit)="enviar()" novalidate>
          @if (error()) {
            <div class="alerta alerta-error" role="alert">{{ error() }}</div>
          }

          <div class="form-row">
            <div class="form-group">
              <label for="nombres">Nombres <span class="required">*</span></label>
              <input id="nombres" class="form-control" formControlName="nombres" autocomplete="given-name" />
              @if (form.controls.nombres.touched && form.controls.nombres.invalid) {
                <span class="error-campo">Ingresa tus nombres.</span>
              }
            </div>
            <div class="form-group">
              <label for="apellidoPaterno">Apellido paterno <span class="required">*</span></label>
              <input id="apellidoPaterno" class="form-control" formControlName="apellidoPaterno" autocomplete="family-name" />
              @if (form.controls.apellidoPaterno.touched && form.controls.apellidoPaterno.invalid) {
                <span class="error-campo">Ingresa tu apellido.</span>
              }
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="apellidoMaterno">Apellido materno</label>
              <input id="apellidoMaterno" class="form-control" formControlName="apellidoMaterno" />
            </div>
            <div class="form-group">
              <label for="telefono">Teléfono</label>
              <input id="telefono" class="form-control" formControlName="telefono" autocomplete="tel" placeholder="+56 9 1234 5678" />
            </div>
          </div>

          <div class="form-group">
            <label for="email">Correo electrónico <span class="required">*</span></label>
            <input id="email" type="email" class="form-control" formControlName="email" autocomplete="email" placeholder="tu@correo.cl" />
            @if (form.controls.email.touched && form.controls.email.invalid) {
              <span class="error-campo">Ingresa un correo válido.</span>
            }
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="password">Contraseña <span class="required">*</span></label>
              <input id="password" type="password" class="form-control" formControlName="password" autocomplete="new-password" />
              <span class="form-hint">Mínimo 8 caracteres.</span>
            </div>
            <div class="form-group">
              <label for="confirmarPassword">Repetir contraseña <span class="required">*</span></label>
              <input id="confirmarPassword" type="password" class="form-control" formControlName="confirmarPassword" autocomplete="new-password" />
            </div>
          </div>

          @if (form.errors?.['noCoinciden'] && form.controls.confirmarPassword.touched) {
            <span class="error-campo">Las contraseñas no coinciden.</span>
          }

          <button type="submit" class="btn btn-primary btn-block" [disabled]="enviando()">
            {{ enviando() ? 'Creando cuenta…' : 'Crear cuenta' }}
          </button>
        </form>

        <p class="auth-pie">
          ¿Ya tienes cuenta?
          <a [routerLink]="['/login']" [queryParams]="queryRetorno()">Inicia sesión</a>
        </p>
      </div>
    </section>
  `,
})
export class RegistroPage {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly toast = inject(ToastService);

  readonly enviando = signal(false);
  readonly error = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group(
    {
      nombres: ['', [Validators.required, Validators.maxLength(100)]],
      apellidoPaterno: ['', [Validators.required, Validators.maxLength(100)]],
      apellidoMaterno: ['', [Validators.maxLength(100)]],
      telefono: ['', [Validators.maxLength(30)]],
      email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
      password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(72)]],
      confirmarPassword: ['', [Validators.required]],
    },
    { validators: clavesIguales },
  );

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
    const valores = this.form.getRawValue();
    const request: RegistroRequest = {
      nombres: valores.nombres.trim(),
      apellidoPaterno: valores.apellidoPaterno.trim(),
      apellidoMaterno: valores.apellidoMaterno.trim() || null,
      email: valores.email.trim(),
      password: valores.password,
      telefono: valores.telefono.trim() || null,
    };

    this.enviando.set(true);
    this.auth
      .registrar(request)
      .pipe(finalize(() => this.enviando.set(false)))
      .subscribe({
        next: (usuario) => {
          this.toast.exito(`Cuenta creada. Hola, ${usuario.nombres}.`);
          const destino = rutaInterna(this.route.snapshot.queryParamMap.get('retorno'), '/');
          this.router.navigateByUrl(destino);
        },
        error: (err) => this.error.set(mensajeDeError(err, 'No se pudo crear la cuenta')),
      });
  }
}
