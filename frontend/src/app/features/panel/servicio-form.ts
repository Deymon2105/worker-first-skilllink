import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { catchError, finalize, of, switchMap } from 'rxjs';
import { CrearServicioRequest } from '../../core/models';
import { mensajeDeError } from '../../core/problem';
import { CatalogoService } from '../../core/services/catalogo.service';
import { ServicioService } from '../../core/services/servicio.service';
import { ToastService } from '../../core/toast.service';

function rangoPrecios(control: AbstractControl): ValidationErrors | null {
  const minimo = control.get('precioMin')?.value;
  const maximo = control.get('precioMax')?.value;
  if (minimo === null || minimo === '' || maximo === null || maximo === '') {
    return null;
  }
  return Number(maximo) >= Number(minimo) ? null : { rango: true };
}

@Component({
  selector: 'app-servicio-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="panel-seccion">
      <div class="panel-seccion-cabecera">
        <div>
          <h2>{{ modoEdicion() ? 'Editar servicio' : 'Publicar servicio' }}</h2>
          <p class="texto-suave">
            Un rango de precios ayuda a los clientes a saber si encajas en su presupuesto.
          </p>
        </div>
        <a routerLink="/panel/servicios" class="btn btn-secondary btn-sm">Volver</a>
      </div>

      @if (cargando()) {
        <div class="loading-center"><span class="spinner"></span></div>
      } @else {
        <form class="form-wrapper form-panel" [formGroup]="form" (ngSubmit)="guardar()" novalidate>
          @if (error()) {
            <div class="alerta alerta-error" role="alert">{{ error() }}</div>
          }

          <div class="form-group">
            <label for="categoriaId">Categoría <span class="required">*</span></label>
            <select id="categoriaId" class="form-control" formControlName="categoriaId">
              <option [ngValue]="0" disabled>Selecciona una categoría</option>
              @for (categoria of categorias(); track categoria.id) {
                <option [ngValue]="categoria.id">{{ categoria.nombre }}</option>
              }
            </select>
            @if (form.controls.categoriaId.touched && form.controls.categoriaId.invalid) {
              <span class="error-campo">Selecciona una categoría.</span>
            }
          </div>

          <div class="form-group">
            <label for="titulo">Título del servicio <span class="required">*</span></label>
            <input id="titulo" class="form-control" formControlName="titulo" maxlength="150" placeholder="Ej: Desarrollo web full stack" />
            @if (form.controls.titulo.touched && form.controls.titulo.invalid) {
              <span class="error-campo">El título es obligatorio (máx. 150 caracteres).</span>
            }
          </div>

          <div class="form-group">
            <label for="descripcion">Descripción <span class="required">*</span></label>
            <textarea
              id="descripcion"
              class="form-control"
              formControlName="descripcion"
              maxlength="2000"
              placeholder="Qué incluye el servicio, cómo trabajas y qué puede esperar el cliente."
            ></textarea>
            @if (form.controls.descripcion.touched && form.controls.descripcion.invalid) {
              <span class="error-campo">La descripción es obligatoria (máx. 2000 caracteres).</span>
            }
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="precioMin">Precio mínimo (CLP) <span class="required">*</span></label>
              <div class="input-with-prefix">
                <span class="input-prefix">$</span>
                <input id="precioMin" type="number" min="0" step="1000" class="form-control" formControlName="precioMin" />
              </div>
              @if (form.controls.precioMin.touched && form.controls.precioMin.invalid) {
                <span class="error-campo">Ingresa un precio mínimo válido.</span>
              }
            </div>
            <div class="form-group">
              <label for="precioMax">Precio máximo (CLP) <span class="required">*</span></label>
              <div class="input-with-prefix">
                <span class="input-prefix">$</span>
                <input id="precioMax" type="number" min="0" step="1000" class="form-control" formControlName="precioMax" />
              </div>
              @if (form.controls.precioMax.touched && form.controls.precioMax.invalid) {
                <span class="error-campo">Ingresa un precio máximo válido.</span>
              }
            </div>
          </div>

          @if (form.errors?.['rango'] && form.controls.precioMax.touched) {
            <span class="error-campo">El precio máximo no puede ser menor que el mínimo.</span>
          }

          <div class="form-group">
            <label for="imagenUrl">Imagen (URL)</label>
            <input id="imagenUrl" class="form-control" formControlName="imagenUrl" maxlength="500" placeholder="https://…" />
            <span class="form-hint">
              Opcional. En este MVP no hay subida de archivos: solo una URL pública.
            </span>
          </div>

          <div class="form-buttons">
            <button type="submit" class="btn btn-primary" [disabled]="guardando()">
              {{ guardando() ? 'Guardando…' : modoEdicion() ? 'Guardar cambios' : 'Publicar servicio' }}
            </button>
            <a routerLink="/panel/servicios" class="btn btn-secondary">Cancelar</a>
          </div>
        </form>
      }
    </div>
  `,
})
export class ServicioFormPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly servicioService = inject(ServicioService);
  private readonly catalogo = inject(CatalogoService);
  private readonly toast = inject(ToastService);

  readonly categorias = this.catalogo.categorias;
  readonly modoEdicion = signal(false);
  readonly cargando = signal(false);
  readonly guardando = signal(false);
  readonly error = signal<string | null>(null);
  private servicioId: number | null = null;

  readonly form = this.fb.group(
    {
      categoriaId: [0, [Validators.required, Validators.min(1)]],
      titulo: ['', [Validators.required, Validators.maxLength(150)]],
      descripcion: ['', [Validators.required, Validators.maxLength(2000)]],
      precioMin: [0, [Validators.required, Validators.min(0)]],
      precioMax: [0, [Validators.required, Validators.min(0)]],
      imagenUrl: ['', [Validators.maxLength(500)]],
    },
    { validators: rangoPrecios },
  );

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (!idParam) {
      this.catalogo.cargarCategorias().subscribe({ error: () => undefined });
      return;
    }

    this.servicioId = Number(idParam);
    this.modoEdicion.set(true);
    this.cargando.set(true);

    // Primero las categorías (para que el <select> tenga opciones) y luego el detalle:
    // si se hace patchValue antes de que existan los <option>, el select queda vacío.
    this.catalogo
      .cargarCategorias()
      .pipe(
        catchError(() => of([])),
        switchMap(() => this.servicioService.detalle(this.servicioId as number)),
        finalize(() => this.cargando.set(false)),
      )
      .subscribe({
        next: (servicio) => {
          this.form.patchValue({
            categoriaId: servicio.categoria.id,
            titulo: servicio.titulo,
            descripcion: servicio.descripcion,
            precioMin: servicio.precioMin,
            precioMax: servicio.precioMax,
            imagenUrl: servicio.imagenUrl ?? '',
          });
        },
        error: (err: HttpErrorResponse) => {
          this.error.set(mensajeDeError(err, 'No se pudo cargar el servicio'));
          if (err.status === 404 || err.status === 403) {
            this.toast.error('El servicio no existe o no te pertenece.');
            this.router.navigateByUrl('/panel/servicios');
          }
        },
      });
  }

  guardar(): void {
    this.error.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const valores = this.form.getRawValue();
    const request: CrearServicioRequest = {
      categoriaId: Number(valores.categoriaId),
      titulo: (valores.titulo ?? '').trim(),
      descripcion: (valores.descripcion ?? '').trim(),
      precioMin: Number(valores.precioMin),
      precioMax: Number(valores.precioMax),
      imagenUrl: (valores.imagenUrl ?? '').trim() || null,
    };

    this.guardando.set(true);
    const peticion =
      this.modoEdicion() && this.servicioId !== null
        ? this.servicioService.actualizar(this.servicioId, request)
        : this.servicioService.crear(request);

    peticion.pipe(finalize(() => this.guardando.set(false))).subscribe({
      next: () => {
        this.toast.exito(
          this.modoEdicion() ? 'Servicio actualizado' : 'Servicio publicado',
        );
        this.router.navigateByUrl('/panel/servicios');
      },
      error: (err) => this.error.set(mensajeDeError(err, 'No se pudo guardar el servicio')),
    });
  }
}
