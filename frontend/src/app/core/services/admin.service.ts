import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AdminAudit, AdminCertificacion, AdminMetricas, AdminServicio, AdminUsuario, Categoria, PageResponse } from '../models';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly http = inject(HttpClient);
  private readonly base = '/api/v1/admin';

  metricas(): Observable<AdminMetricas> { return this.http.get<AdminMetricas>(`${this.base}/metricas`); }

  auditoria(page = 0, size = 20): Observable<PageResponse<AdminAudit>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<PageResponse<AdminAudit>>(`${this.base}/auditoria`, { params });
  }

  usuarios(page = 0, size = 20): Observable<PageResponse<AdminUsuario>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<PageResponse<AdminUsuario>>(`${this.base}/usuarios`, { params });
  }
  cambiarRol(id: number, rol: 'USER'|'ADMIN'): Observable<AdminUsuario> {
    return this.http.patch<AdminUsuario>(`${this.base}/usuarios/${id}/rol`, { rol });
  }
  cambiarActivo(id: number, activo: boolean): Observable<AdminUsuario> {
    return this.http.patch<AdminUsuario>(`${this.base}/usuarios/${id}/activo`, { activo });
  }

  servicios(page = 0, size = 20): Observable<PageResponse<AdminServicio>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<PageResponse<AdminServicio>>(`${this.base}/servicios`, { params });
  }
  moderarServicio(id: number, body: {activo:boolean; eliminado:boolean}): Observable<AdminServicio> {
    return this.http.patch<AdminServicio>(`${this.base}/servicios/${id}/moderacion`, body);
  }

  certificaciones(): Observable<AdminCertificacion[]> {
    return this.http.get<AdminCertificacion[]>(`${this.base}/certificaciones`);
  }
  validarCertificacion(id: number, estado: 'APROBADA'|'RECHAZADA'): Observable<AdminCertificacion> {
    return this.http.patch<AdminCertificacion>(`${this.base}/certificaciones/${id}/estado`, { estado });
  }

  categorias(): Observable<Categoria[]> { return this.http.get<Categoria[]>(`${this.base}/categorias`); }
  crearCategoria(body: {nombre:string; slug:string; descripcion?:string|null}): Observable<Categoria> {
    return this.http.post<Categoria>(`${this.base}/categorias`, body);
  }
  actualizarCategoria(id:number, body:{nombre:string; slug:string; descripcion?:string|null}): Observable<Categoria> {
    return this.http.put<Categoria>(`${this.base}/categorias/${id}`, body);
  }
  eliminarCategoria(id:number): Observable<void> { return this.http.delete<void>(`${this.base}/categorias/${id}`); }
}
