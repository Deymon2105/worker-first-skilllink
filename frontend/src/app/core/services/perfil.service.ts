import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  ActualizarPerfilRequest,
  CrearPerfilRequest,
  PerfilPagina,
  PerfilPublico,
} from '../models';

@Injectable({ providedIn: 'root' })
export class PerfilService {
  private readonly http = inject(HttpClient);

  publico(username: string): Observable<PerfilPagina> {
    return this.http.get<PerfilPagina>(`/api/v1/perfiles/${encodeURIComponent(username)}`);
  }

  /** 404 si el usuario todavía no creó su perfil de trabajador. */
  mio(): Observable<PerfilPublico> {
    return this.http.get<PerfilPublico>('/api/v1/perfiles/me');
  }

  crear(request: CrearPerfilRequest): Observable<PerfilPublico> {
    return this.http.post<PerfilPublico>('/api/v1/perfiles', request);
  }

  actualizar(request: ActualizarPerfilRequest): Observable<PerfilPublico> {
    return this.http.put<PerfilPublico>('/api/v1/perfiles/me', request);
  }
}
