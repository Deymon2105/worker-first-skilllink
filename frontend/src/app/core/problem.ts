import { HttpErrorResponse } from '@angular/common/http';

interface ErrorCampo {
  campo: string;
  mensaje: string;
}

interface ProblemDetails {
  title?: string;
  detail?: string;
  errores?: ErrorCampo[];
}

/**
 * Extrae un mensaje legible de un ProblemDetail (RFC 7807) del backend.
 * No muestra detalles técnicos al usuario.
 */
export function mensajeDeError(error: unknown, porDefecto = 'Ocurrió un error inesperado'): string {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) {
      return 'No se pudo conectar con el servidor';
    }
    const cuerpo = error.error as ProblemDetails | string | null;
    if (cuerpo && typeof cuerpo === 'object') {
      if (Array.isArray(cuerpo.errores) && cuerpo.errores.length > 0) {
        return cuerpo.errores.map((e) => e.mensaje).join('. ');
      }
      return cuerpo.detail || cuerpo.title || porDefecto;
    }
    if (typeof cuerpo === 'string' && cuerpo.trim().length > 0) {
      return cuerpo;
    }
  }
  return porDefecto;
}

/** Evita redirecciones abiertas: solo acepta rutas internas. */
export function rutaInterna(valor: string | null | undefined, porDefecto = '/panel'): string {
  if (!valor || !valor.startsWith('/') || valor.startsWith('//')) {
    return porDefecto;
  }
  return valor;
}
