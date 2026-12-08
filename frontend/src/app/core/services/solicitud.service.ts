import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { EstadoSolicitud, Solicitud } from '../models';

@Injectable({ providedIn: 'root' })
export class SolicitudService {
  private readonly http = inject(HttpClient);

  recibidas(): Observable<Solicitud[]> {
    return this.http.get<Solicitud[]>('/api/v1/solicitudes/recibidas');
  }

  enviadas(): Observable<Solicitud[]> {
    return this.http.get<Solicitud[]>('/api/v1/solicitudes/enviadas');
  }

  responder(id: number, estado: Exclude<EstadoSolicitud, 'PENDIENTE'>): Observable<Solicitud> {
    return this.http.patch<Solicitud>(`/api/v1/solicitudes/${id}`, { estado });
  }
}
