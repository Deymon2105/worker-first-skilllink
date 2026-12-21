/**
 * Contratos de la API v1. Espejo de los DTOs del backend.
 * Si el backend cambia, esto debe cambiar en el mismo commit.
 */

export type Rol = 'USER' | 'ADMIN';
export type EstadoSolicitud = 'PENDIENTE' | 'ACEPTADA' | 'RECHAZADA';

export interface Usuario {
  id: number;
  nombres: string;
  apellidoPaterno: string;
  apellidoMaterno: string | null;
  email: string;
  telefono: string | null;
  rol: Rol;
  tienePerfil: boolean;
  username: string | null;
}

export interface AuthResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  usuario: Usuario;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegistroRequest {
  nombres: string;
  apellidoPaterno: string;
  apellidoMaterno?: string | null;
  email: string;
  password: string;
  telefono?: string | null;
}

export interface Categoria {
  id: number;
  nombre: string;
  slug: string;
  descripcion: string;
}

export interface Comuna {
  id: number;
  nombre: string;
}

export interface Region {
  id: number;
  nombre: string;
}

export interface Certificacion {
  id: number;
  nombre: string;
  entidadEmisora: string;
  fechaEmision: string;
  urlVerificacion: string | null;
  estado?: 'PENDIENTE' | 'APROBADA' | 'RECHAZADA';
}

export interface PerfilPublico {
  id: number;
  username: string;
  nombres: string;
  apellidoPaterno: string;
  descripcion: string | null;
  experienciaAnios: number | null;
  resumenCv: string | null;
  comunas: Comuna[];
  certificaciones: Certificacion[];
}

export interface PerfilPagina {
  perfil: PerfilPublico;
  servicios: ServicioResumen[];
}

export interface ServicioResumen {
  id: number;
  titulo: string;
  descripcion: string;
  categoria: Categoria;
  precioMin: number;
  precioMax: number;
  moneda: string;
  imagenUrl: string | null;
  activo: boolean;
  perfilUsername: string;
  perfilNombre: string;
  comunas: Comuna[];
}

export interface ServicioDetalle {
  id: number;
  titulo: string;
  descripcion: string;
  categoria: Categoria;
  precioMin: number;
  precioMax: number;
  moneda: string;
  imagenUrl: string | null;
  activo: boolean;
  createdAt: string;
  perfil: PerfilPublico;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface AdminUsuario {
  id: number; nombres: string; apellidoPaterno: string; apellidoMaterno: string | null;
  email: string; rol: Rol; activo: boolean; tienePerfil: boolean;
}
export interface AdminServicio {
  id: number; titulo: string; categoria: string; trabajador: string; username: string;
  precioMin: number; precioMax: number; moneda: string; activo: boolean; eliminado: boolean;
}
export interface AdminCertificacion {
  id: number; perfilId: number; username: string; nombre: string; entidadEmisora: string;
  fechaEmision: string; urlVerificacion: string | null; estado: 'PENDIENTE'|'APROBADA'|'RECHAZADA';
}
export interface AdminMetricas {
  usuarios: number; perfiles: number; servicios: number; solicitudes: number; certificacionesPendientes: number;
}

export interface AdminAudit {
  id: number; actorId: number; actorEmail: string; accion: string; entidad: string;
  entidadId: number | null; detalle: string | null; createdAt: string;
}

export interface Contacto {
  nombres: string;
  apellidoPaterno: string;
  email: string;
  telefono: string | null;
  username: string | null;
}

export interface Solicitud {
  id: number;
  servicioId: number;
  servicioTitulo: string;
  servicioImagenUrl: string | null;
  mensaje: string;
  estado: EstadoSolicitud;
  createdAt: string;
  respondedAt: string | null;
  solicitanteNombre: string;
  soySolicitante: boolean;
  contacto: Contacto | null;
}

export interface CertificacionRequest {
  nombre: string;
  entidadEmisora: string;
  fechaEmision: string;
  urlVerificacion?: string | null;
}

export interface CrearPerfilRequest {
  username: string;
  descripcion?: string | null;
  experienciaAnios?: number | null;
  resumenCv?: string | null;
  comunasIds: number[];
  certificaciones: CertificacionRequest[];
}

export type ActualizarPerfilRequest = CrearPerfilRequest;

export interface CrearServicioRequest {
  categoriaId: number;
  titulo: string;
  descripcion: string;
  precioMin: number;
  precioMax: number;
  imagenUrl?: string | null;
}

export interface ActualizarServicioRequest extends CrearServicioRequest {
  activo?: boolean | null;
}

export interface FiltrosServicio {
  categoria?: string;
  comuna?: number;
  q?: string;
  page?: number;
  size?: number;
}
