import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { Certificacion, CrearPerfilRequest, PerfilPublico } from '../../core/models';
import { mensajeDeError } from '../../core/problem';
import { CatalogoService } from '../../core/services/catalogo.service';
import { PerfilService } from '../../core/services/perfil.service';
import { ToastService } from '../../core/toast.service';

@Component({
  selector: 'app-mi-perfil',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="panel-seccion">
      <div class="panel-seccion-cabecera">
        <div>
          <h2>{{ esCreacion() ? 'Crear perfil de trabajador' : 'Mi perfil de trabajador' }}</h2>
          <p class="texto-suave">
            Tu perfil es lo que ven los clientes. El correo y teléfono de tu cuenta
            nunca se muestran: solo se comparten al aceptar una solicitud.
          </p>
        </div>
        @if (!esCreacion() && usernamePublico()) {
          <a [routerLink]="['/perfil', usernamePublico()]" class="btn btn-secondary btn-sm">Ver perfil público</a>
        }
      </div>

      @if (cargando()) {
        <div class="loading-center"><span class="spinner"></span></div>
      } @else {
        @if (esCreacion()) {
          <div class="alerta alerta-info">
            Necesitas un perfil para publicar servicios y recibir solicitudes.
            Puedes crearlo ahora; después podrás editarlo cuando quieras.
          </div>
        }

        <form class="form-wrapper form-panel" [formGroup]="form" (ngSubmit)="guardar()" novalidate>
          @if (error()) {
            <div class="alerta alerta-error" role="alert">{{ error() }}</div>
          }

          <div class="form-group">
            <label for="username">Nombre de usuario público <span class="required">*</span></label>
            <div class="input-with-prefix">
              <span class="input-prefix">skilllink.cl/perfil/</span>
              <input
                id="username"
                class="form-control input-con-prefijo-largo"
                formControlName="username"
                placeholder="carlos-mendoza"
                autocomplete="off"
              />
            </div>
            <span class="form-hint">
              Minúsculas, números y guiones (3 a 50). Es la URL de tu perfil.
            </span>
            @if (form.controls.username.touched && form.controls.username.invalid) {
              <span class="error-campo">El username debe tener 3-50 caracteres: minúsculas, números o guiones.</span>
            }
          </div>

          <div class="form-group">
            <label for="descripcion">Descripción breve</label>
            <textarea
              id="descripcion"
              class="form-control"
              formControlName="descripcion"
              maxlength="2000"
              placeholder="A qué te dedicas, cuánta experiencia tienes y cómo trabajas."
            ></textarea>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="experienciaAnios">Años de experiencia</label>
              <input id="experienciaAnios" type="number" min="0" max="70" class="form-control" formControlName="experienciaAnios" />
            </div>
            <div class="form-group">
              <label for="resumenCv">Experiencia y enfoque</label>
              <input id="resumenCv" class="form-control" formControlName="resumenCv" maxlength="4000" placeholder="Ej: Especialista en Spring Boot y Angular" />
            </div>
          </div>

          <div class="form-group">
            <label>Comunas de cobertura <span class="required">*</span></label>
            <div class="checkbox-grid">
              @for (comuna of comunas(); track comuna.id) {
                <label class="check-item" [class.seleccionado]="comunasSeleccionadas().has(comuna.id)">
                  <input
                    type="checkbox"
                    [checked]="comunasSeleccionadas().has(comuna.id)"
                    (change)="alternarComuna(comuna.id)"
                  />
                  <span>{{ comuna.nombre }}</span>
                </label>
              }
            </div>
            <span class="form-hint">Elige al menos una comuna donde prestas servicios.</span>
            @if (mostrarErrorComunas()) {
              <span class="error-campo">Debes elegir al menos una comuna.</span>
            }
          </div>

          <div class="form-group">
            <div class="cert-form-titulo">
              <label>Certificaciones</label>
              <button type="button" class="btn btn-sm btn-secondary" (click)="agregarCertificacion()">
                + Agregar
              </button>
            </div>

            <div formArrayName="certificaciones" class="cert-lista-form">
              @for (grupo of certificaciones.controls; track $index; let i = $index) {
                <div class="cert-form" [formGroupName]="i">
                  <div class="cert-form-cabecera">
                    <strong>Certificación {{ i + 1 }}</strong>
                    @if (estadosCertificaciones()[i]; as estado) {
                      <span class="cert-estado cert-estado-{{ estado.toLowerCase() }}">
                        {{ estado === 'APROBADA' ? 'Validada' : estado === 'RECHAZADA' ? 'Rechazada' : 'Pendiente de validación' }}
                      </span>
                    }
                    <button type="button" class="btn btn-sm btn-outline-danger" (click)="quitarCertificacion(i)">
                      Quitar
                    </button>
                  </div>

                  <div class="form-row">
                    <div class="form-group">
                      <label>Nombre</label>
                      <input class="form-control" formControlName="nombre" />
                      @if (grupo.get('nombre')?.touched && grupo.get('nombre')?.invalid) {
                        <span class="error-campo">El nombre es obligatorio.</span>
                      }
                    </div>
                    <div class="form-group">
                      <label>Entidad emisora</label>
                      <input class="form-control" formControlName="entidadEmisora" />
                      @if (grupo.get('entidadEmisora')?.touched && grupo.get('entidadEmisora')?.invalid) {
                        <span class="error-campo">La entidad es obligatoria.</span>
                      }
                    </div>
                  </div>

                  <div class="form-row">
                    <div class="form-group">
                      <label>Fecha de emisión</label>
                      <input type="date" class="form-control" formControlName="fechaEmision" [max]="hoy" />
                      @if (grupo.get('fechaEmision')?.touched && grupo.get('fechaEmision')?.invalid) {
                        <span class="error-campo">La fecha es obligatoria.</span>
                      }
                    </div>
                    <div class="form-group">
                      <label>URL de verificación</label>
                      <input class="form-control" formControlName="urlVerificacion" placeholder="https://…" />
                    </div>
                  </div>
                </div>
              }
            </div>

            @if (certificaciones.length === 0) {
              <p class="texto-suave">Sin certificaciones. Puedes agregar las que tengas.</p>
            }
          </div>

          <div class="form-buttons">
            <button type="submit" class="btn btn-primary" [disabled]="guardando()">
              {{ guardando() ? 'Guardando…' : esCreacion() ? 'Crear perfil' : 'Guardar cambios' }}
            </button>
            @if (!esCreacion()) {
              <a [routerLink]="['/perfil', usernamePublico()]" class="btn btn-secondary">Ver perfil público</a>
            }
          </div>
        </form>
      }
    </div>
  `,
})
export class MiPerfilPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly perfilService = inject(PerfilService);
  private readonly catalogo = inject(CatalogoService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  readonly comunas = this.catalogo.comunas;
  readonly cargando = signal(true);
  readonly guardando = signal(false);
  readonly error = signal<string | null>(null);
  readonly esCreacion = signal(!this.auth.tienePerfil());
  readonly comunasSeleccionadas = signal<ReadonlySet<number>>(new Set());
  readonly mostrarErrorComunas = signal(false);
  readonly usernamePublico = signal('');
  readonly certificaciones = new FormArray<FormGroup>([]);
  readonly hoy = new Date().toISOString().slice(0, 10);

  readonly form = this.fb.group({
    username: ['', [Validators.required, Validators.pattern(/^[a-z0-9-]{3,50}$/)]],
    descripcion: ['', [Validators.maxLength(2000)]],
    experienciaAnios: [null as number | null, [Validators.min(0), Validators.max(70)]],
    resumenCv: ['', [Validators.maxLength(4000)]],
    // El FormArray debe colgar del FormGroup raíz: si no, `formArrayName`
    // no lo encuentra y `formGroupName` revienta al renderizar.
    certificaciones: this.certificaciones,
  });

  ngOnInit(): void {
    this.catalogo.cargarComunas().subscribe({ error: () => undefined });

    if (this.auth.tienePerfil()) {
      this.cargarPerfil();
    } else {
      this.esCreacion.set(true);
      this.cargando.set(false);
    }
  }

  private cargarPerfil(): void {
    this.cargando.set(true);
    this.perfilService
      .mio()
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: (perfil) => this.aplicarPerfil(perfil),
        error: (err: HttpErrorResponse) => {
          if (err.status === 404) {
            this.esCreacion.set(true);
          } else {
            this.error.set(mensajeDeError(err, 'No se pudo cargar tu perfil'));
          }
        },
      });
  }

  private aplicarPerfil(perfil: PerfilPublico): void {
    this.form.patchValue({
      username: perfil.username,
      descripcion: perfil.descripcion ?? '',
      experienciaAnios: perfil.experienciaAnios,
      resumenCv: perfil.resumenCv ?? '',
    });
    this.comunasSeleccionadas.set(new Set(perfil.comunas.map((comuna) => comuna.id)));
    this.certificaciones.clear();
    perfil.certificaciones.forEach((certificacion) =>
      this.certificaciones.push(this.nuevaCertificacion(certificacion)),
    );
    this.estadosCertificaciones.set(perfil.certificaciones.map((c) => c.estado));
    this.usernamePublico.set(perfil.username);
  }

  private nuevaCertificacion(certificacion?: Certificacion): FormGroup {
    return this.fb.group({
      nombre: [certificacion?.nombre ?? '', [Validators.required, Validators.maxLength(150)]],
      entidadEmisora: [
        certificacion?.entidadEmisora ?? '',
        [Validators.required, Validators.maxLength(150)],
      ],
      fechaEmision: [certificacion?.fechaEmision ?? '', [Validators.required]],
      urlVerificacion: [certificacion?.urlVerificacion ?? '', [Validators.maxLength(500)]],
    });
  }

  alternarComuna(id: number): void {
    this.comunasSeleccionadas.update((actuales) => {
      const copia = new Set(actuales);
      if (copia.has(id)) {
        copia.delete(id);
      } else {
        copia.add(id);
      }
      return copia;
    });
    if (this.comunasSeleccionadas().size > 0) {
      this.mostrarErrorComunas.set(false);
    }
  }

  readonly estadosCertificaciones = signal<(string | undefined)[]>([]);

  agregarCertificacion(): void {
    this.certificaciones.push(this.nuevaCertificacion());
    this.estadosCertificaciones.update((estados) => [...estados, undefined]);
  }

  quitarCertificacion(indice: number): void {
    this.certificaciones.removeAt(indice);
    this.estadosCertificaciones.update((estados) => estados.filter((_, i) => i !== indice));
  }

  guardar(): void {
    this.error.set(null);
    this.form.markAllAsTouched();
    this.certificaciones.markAllAsTouched();
    const sinComunas = this.comunasSeleccionadas().size === 0;
    this.mostrarErrorComunas.set(sinComunas);

    if (this.form.invalid || this.certificaciones.invalid || sinComunas) {
      return;
    }

    const valores = this.form.getRawValue();
    const request: CrearPerfilRequest = {
      username: (valores.username ?? '').trim().toLowerCase(),
      descripcion: valores.descripcion?.trim() || null,
      experienciaAnios:
        valores.experienciaAnios === null || valores.experienciaAnios === undefined
          ? null
          : Number(valores.experienciaAnios),
      resumenCv: valores.resumenCv?.trim() || null,
      comunasIds: [...this.comunasSeleccionadas()],
      certificaciones: this.certificaciones.controls.map((grupo) => ({
        nombre: String(grupo.get('nombre')?.value ?? '').trim(),
        entidadEmisora: String(grupo.get('entidadEmisora')?.value ?? '').trim(),
        fechaEmision: String(grupo.get('fechaEmision')?.value ?? ''),
        urlVerificacion: String(grupo.get('urlVerificacion')?.value ?? '').trim() || null,
      })),
    };

    const eraCreacion = this.esCreacion();
    this.guardando.set(true);

    const peticion = eraCreacion
      ? this.perfilService.crear(request)
      : this.perfilService.actualizar(request);

    peticion.pipe(finalize(() => this.guardando.set(false))).subscribe({
      next: (perfil) => {
        this.auth.actualizarPerfilEnSesion(perfil.username);
        this.esCreacion.set(false);
        this.aplicarPerfil(perfil);
        this.toast.exito(eraCreacion ? 'Perfil creado. Ya puedes publicar servicios.' : 'Perfil actualizado');
        if (eraCreacion) {
          this.router.navigateByUrl('/panel/servicios');
        }
      },
      error: (err) => this.error.set(mensajeDeError(err, 'No se pudo guardar el perfil')),
    });
  }
}
