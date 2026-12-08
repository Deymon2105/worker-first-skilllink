import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable, of, tap } from 'rxjs';
import { Categoria, Comuna, Region } from '../models';

/**
 * Datos maestros que casi no cambian (categorías y comunas).
 * Se cachean en memoria para no repetir requests en cada pantalla.
 */
@Injectable({ providedIn: 'root' })
export class CatalogoService {
  private readonly http = inject(HttpClient);

  private readonly categoriasSignal = signal<Categoria[]>([]);
  private readonly comunasSignal = signal<Comuna[]>([]);

  readonly categorias = this.categoriasSignal.asReadonly();
  readonly comunas = this.comunasSignal.asReadonly();

  cargarCategorias(): Observable<Categoria[]> {
    if (this.categoriasSignal().length > 0) {
      return of(this.categoriasSignal());
    }
    return this.http
      .get<Categoria[]>('/api/v1/categorias')
      .pipe(tap((categorias) => this.categoriasSignal.set(categorias)));
  }

  cargarComunas(): Observable<Comuna[]> {
    if (this.comunasSignal().length > 0) {
      return of(this.comunasSignal());
    }
    return this.http
      .get<Comuna[]>('/api/v1/ubicaciones/comunas')
      .pipe(tap((comunas) => this.comunasSignal.set(comunas)));
  }

  cargarRegiones(): Observable<Region[]> {
    return this.http.get<Region[]>('/api/v1/ubicaciones/regiones');
  }
}
