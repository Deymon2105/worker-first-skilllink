import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../../core/services/admin.service';
import { ToastService } from '../../../core/toast.service';
import { AdminAudit, AdminCertificacion, AdminMetricas, AdminServicio, AdminUsuario, Categoria } from '../../../core/models';

@Component({
  selector: 'app-admin-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, DatePipe],
  template: `
  <div class="admin">
    <h2>Panel de administración</h2>

    @if (metricas(); as m) {
      <div class="metricas">
        <div class="metrica"><b>{{m.usuarios}}</b><span>Usuarios</span></div>
        <div class="metrica"><b>{{m.perfiles}}</b><span>Perfiles</span></div>
        <div class="metrica"><b>{{m.servicios}}</b><span>Servicios</span></div>
        <div class="metrica"><b>{{m.solicitudes}}</b><span>Solicitudes</span></div>
        <div class="metrica"><b>{{m.certificacionesPendientes}}</b><span>Certif. pendientes</span></div>
      </div>
    }

    <section class="admin-bloque">
      <h3>Usuarios</h3>
      <table class="admin-tabla">
        <thead><tr><th>Email</th><th>Nombre</th><th>Rol</th><th>Activo</th><th>Acciones</th></tr></thead>
        <tbody>
          @for (u of usuarios(); track u.id) {
            <tr>
              <td>{{u.email}}</td>
              <td>{{u.nombres}} {{u.apellidoPaterno}}</td>
              <td>{{u.rol}}</td>
              <td>{{u.activo ? 'Sí' : 'No'}}</td>
              <td class="acciones">
                <button class="btn btn-sm" (click)="toggleRol(u)">{{u.rol === 'ADMIN' ? 'Quitar admin' : 'Hacer admin'}}</button>
                <button class="btn btn-sm btn-outline-danger" (click)="toggleActivo(u)">{{u.activo ? 'Desactivar' : 'Activar'}}</button>
              </td>
            </tr>
          }
        </tbody>
      </table>
    </section>

    <section class="admin-bloque">
      <h3>Servicios (moderación)</h3>
      <table class="admin-tabla">
        <thead><tr><th>Título</th><th>Trabajador</th><th>Categoría</th><th>Estado</th><th>Acciones</th></tr></thead>
        <tbody>
          @for (s of servicios(); track s.id) {
            <tr>
              <td>{{s.titulo}}</td>
              <td>{{s.trabajador}} ({{'@'+s.username}})</td>
              <td>{{s.categoria}}</td>
              <td>{{s.eliminado ? 'Eliminado' : (s.activo ? 'Activo' : 'Pausado')}}</td>
              <td class="acciones">
                @if (!s.eliminado) {
                  <button class="btn btn-sm" (click)="moderar(s, !s.activo, false)">{{s.activo ? 'Pausar' : 'Activar'}}</button>
                  <button class="btn btn-sm btn-outline-danger" (click)="moderar(s, false, true)">Eliminar</button>
                } @else { <span class="texto-suave">—</span> }
              </td>
            </tr>
          }
        </tbody>
      </table>
    </section>

    <section class="admin-bloque">
      <h3>Certificaciones pendientes</h3>
      @if (certificaciones().length === 0) { <p class="texto-suave">No hay certificaciones pendientes.</p> }
      @for (c of certificaciones(); track c.id) {
        <div class="cert-admin">
          <div>
            <b>{{c.nombre}}</b> — {{c.entidadEmisora}} ({{c.username}}) · {{c.fechaEmision}}
            @if (c.urlVerificacion) { <a [href]="c.urlVerificacion" target="_blank" rel="noopener">verificar</a> }
          </div>
          <div class="acciones">
            <button class="btn btn-sm btn-primary" (click)="validar(c, 'APROBADA')">Aprobar</button>
            <button class="btn btn-sm btn-outline-danger" (click)="validar(c, 'RECHAZADA')">Rechazar</button>
          </div>
        </div>
      }
    </section>

    <section class="admin-bloque">
      <h3>Auditoría (últimas acciones)</h3>
      @if (auditoria().length === 0) { <p class="texto-suave">Sin acciones registradas.</p> }
      @if (auditoria().length > 0) {
        <table class="admin-tabla">
          <thead><tr><th>Fecha</th><th>Actor</th><th>Acción</th><th>Entidad</th><th>Detalle</th></tr></thead>
          <tbody>
            @for (a of auditoria(); track a.id) {
              <tr>
                <td>{{ a.createdAt | date:'dd/MM HH:mm' }}</td>
                <td>{{ a.actorEmail }}</td>
                <td>{{ a.accion }}</td>
                <td>{{ a.entidad }} #{{ a.entidadId }}</td>
                <td>{{ a.detalle || '—' }}</td>
              </tr>
            }
          </tbody>
        </table>
      }
    </section>

    <section class="admin-bloque">
      <h3>Categorías</h3>
      <form class="cat-form" (ngSubmit)="guardarCategoria()">
        <input [(ngModel)]="catNombre" name="nombre" placeholder="Nombre" required />
        <input [(ngModel)]="catSlug" name="slug" placeholder="slug" required />
        <button class="btn btn-sm btn-primary" type="submit">{{catEditId ? 'Actualizar' : 'Crear'}}</button>
        @if (catEditId) { <button type="button" class="btn btn-sm" (click)="cancelarEdicion()">Cancelar</button> }
      </form>
      <table class="admin-tabla">
        <thead><tr><th>Nombre</th><th>Slug</th><th>Acciones</th></tr></thead>
        <tbody>
          @for (c of categorias(); track c.id) {
            <tr>
              <td>{{c.nombre}}</td><td>{{c.slug}}</td>
              <td class="acciones">
                <button class="btn btn-sm" (click)="editarCat(c)">Editar</button>
                <button class="btn btn-sm btn-outline-danger" (click)="borrarCat(c)">Eliminar</button>
              </td>
            </tr>
          }
        </tbody>
      </table>
    </section>
  </div>
  `,
  styles: [`
    .admin h2 { margin-bottom: 1rem; }
    .metricas { display:grid; grid-template-columns: repeat(auto-fit,minmax(140px,1fr)); gap:12px; margin-bottom:1.5rem; }
    .metrica { background:#fff; border:1px solid #e5e7eb; border-radius:10px; padding:14px; text-align:center; }
    .metrica b { display:block; font-size:1.6rem; }
    .metrica span { color:#6b7280; font-size:.85rem; }
    .admin-bloque { background:#fff; border:1px solid #e5e7eb; border-radius:10px; padding:16px; margin-bottom:16px; }
    .admin-bloque h3 { margin:0 0 12px; }
    .admin-tabla { width:100%; border-collapse:collapse; font-size:.92rem; }
    .admin-tabla th,.admin-tabla td { padding:8px; border-bottom:1px solid #eee; text-align:left; vertical-align:middle; }
    .acciones { display:flex; gap:6px; flex-wrap:wrap; }
    .cert-admin { display:flex; justify-content:space-between; gap:12px; padding:10px 0; border-bottom:1px solid #eee; align-items:center; }
    .cat-form { display:flex; gap:8px; margin-bottom:12px; flex-wrap:wrap; }
    .cat-form input { padding:8px; border:1px solid #d1d5db; border-radius:8px; }
    .btn-outline-danger { border:1px solid #dc2626; color:#dc2626; background:transparent; }
  `],
})
export class AdminPage {
  private readonly api = inject(AdminService);
  private readonly toast = inject(ToastService);

  readonly metricas = signal<AdminMetricas | null>(null);
  readonly usuarios = signal<AdminUsuario[]>([]);
  readonly servicios = signal<AdminServicio[]>([]);
  readonly certificaciones = signal<AdminCertificacion[]>([]);
  readonly categorias = signal<Categoria[]>([]);
  readonly auditoria = signal<AdminAudit[]>([]);

  catNombre = ''; catSlug = ''; catEditId: number | null = null;

  constructor() { this.cargar(); }

  cargar() {
    this.api.metricas().subscribe({ next: (m) => this.metricas.set(m) });
    this.api.usuarios().subscribe({ next: (r) => this.usuarios.set(r.content) });
    this.api.servicios().subscribe({ next: (r) => this.servicios.set(r.content) });
    this.api.certificaciones().subscribe({ next: (r) => this.certificaciones.set(r) });
    this.api.categorias().subscribe({ next: (r) => this.categorias.set(r) });
    this.api.auditoria().subscribe({ next: (r) => this.auditoria.set(r.content) });
  }

  toggleRol(u: AdminUsuario) {
    const rol = u.rol === 'ADMIN' ? 'USER' : 'ADMIN';
    this.api.cambiarRol(u.id, rol).subscribe({
      next: (n) => { this.usuarios.update(list => list.map(x => x.id===n.id?n:x)); this.toast.exito('Rol actualizado'); },
      error: (e) => this.toast.error(e?.error?.detail || 'Error'),
    });
  }
  toggleActivo(u: AdminUsuario) {
    this.api.cambiarActivo(u.id, !u.activo).subscribe({
      next: (n) => { this.usuarios.update(list => list.map(x => x.id===n.id?n:x)); this.toast.exito('Usuario actualizado'); },
      error: (e) => this.toast.error(e?.error?.detail || 'Error'),
    });
  }
  moderar(s: AdminServicio, activo: boolean, eliminado: boolean) {
    this.api.moderarServicio(s.id, {activo, eliminado}).subscribe({
      next: (n) => { this.servicios.update(list => list.map(x => x.id===n.id?n:x)); this.toast.exito('Servicio actualizado'); this.refrescarMetricas(); },
      error: (e) => this.toast.error(e?.error?.detail || 'Error'),
    });
  }
  validar(c: AdminCertificacion, estado: 'APROBADA'|'RECHAZADA') {
    this.api.validarCertificacion(c.id, estado).subscribe({
      next: () => { this.certificaciones.update(list => list.filter(x => x.id!==c.id)); this.toast.exito('Certificación actualizada'); this.refrescarMetricas(); },
      error: (e) => this.toast.error(e?.error?.detail || 'Error'),
    });
  }
  guardarCategoria() {
    const body = { nombre: this.catNombre.trim(), slug: this.catSlug.trim(), descripcion: null };
    const obs = this.catEditId ? this.api.actualizarCategoria(this.catEditId, body) : this.api.crearCategoria(body);
    obs.subscribe({
      next: () => { this.toast.exito('Categoría guardada'); this.cancelarEdicion(); this.api.categorias().subscribe(r=>this.categorias.set(r)); },
      error: (e) => this.toast.error(e?.error?.detail || 'Error'),
    });
  }
  editarCat(c: Categoria) { this.catEditId = c.id; this.catNombre = c.nombre; this.catSlug = c.slug; }
  cancelarEdicion() { this.catEditId = null; this.catNombre=''; this.catSlug=''; }
  borrarCat(c: Categoria) {
    if (!confirm(`¿Eliminar categoría "${c.nombre}"?`)) return;
    this.api.eliminarCategoria(c.id).subscribe({
      next: () => { this.categorias.update(list => list.filter(x=>x.id!==c.id)); this.toast.exito('Categoría eliminada'); },
      error: (e) => this.toast.error(e?.error?.detail || 'No se pudo eliminar (puede estar en uso)'),
    });
  }
  private refrescarMetricas() {
    this.api.metricas().subscribe({ next: (m)=>this.metricas.set(m) });
    this.api.auditoria().subscribe({ next: (r)=>this.auditoria.set(r.content) });
  }
}
