import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  ActualizarServicioRequest,
  CrearServicioRequest,
  FiltrosServicio,
  PageResponse,
  ServicioDetalle,
  ServicioResumen,
  Solicitud,
} from '../models';

@Injectable({ providedIn: 'root' })
export class ServicioService {
  private readonly http = inject(HttpClient);

  buscar(filtros: FiltrosServicio): Observable<PageResponse<ServicioResumen>> {
    let params = new HttpParams();
    if (filtros.categoria) {
      params = params.set('categoria', filtros.categoria);
    }
    if (filtros.comuna != null) {
      params = params.set('comuna', String(filtros.comuna));
    }
    if (filtros.q) {
      params = params.set('q', filtros.q);
    }
    params = params.set('page', String(filtros.page ?? 0));
    params = params.set('size', String(filtros.size ?? 12));

    return this.http.get<PageResponse<ServicioResumen>>('/api/v1/servicios', { params });
  }

  detalle(id: number): Observable<ServicioDetalle> {
    return this.http.get<ServicioDetalle>(`/api/v1/servicios/${id}`);
  }

  mios(): Observable<ServicioResumen[]> {
    return this.http.get<ServicioResumen[]>('/api/v1/servicios/mios');
  }

  crear(request: CrearServicioRequest): Observable<ServicioDetalle> {
    return this.http.post<ServicioDetalle>('/api/v1/servicios', request);
  }

  actualizar(id: number, request: ActualizarServicioRequest): Observable<ServicioDetalle> {
    return this.http.put<ServicioDetalle>(`/api/v1/servicios/${id}`, request);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`/api/v1/servicios/${id}`);
  }

  solicitarContacto(id: number, mensaje: string): Observable<Solicitud> {
    return this.http.post<Solicitud>(`/api/v1/servicios/${id}/solicitudes`, { mensaje });
  }
}
