import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { catchError, finalize, firstValueFrom, from, map, Observable, of, tap, throwError } from 'rxjs';
import {
  AuthResponse,
  LoginRequest,
  RegistroRequest,
  Usuario,
} from '../models';

/**
 * Sesión en memoria. El access token NUNCA se guarda en localStorage.
 * El refresh token vive en una cookie HttpOnly manejada por el backend.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);

  private readonly usuarioActual = signal<Usuario | null>(null);
  private readonly token = signal<string | null>(null);
  private refresco: Promise<string | null> | null = null;

  readonly usuario = this.usuarioActual.asReadonly();
  readonly accessToken = this.token.asReadonly();
  readonly autenticado = computed(() => this.usuarioActual() !== null);
  readonly tienePerfil = computed(() => this.usuarioActual()?.tienePerfil === true);
  readonly esAdmin = computed(() => this.usuarioActual()?.rol === 'ADMIN');

  iniciarSesion(credenciales: LoginRequest): Observable<Usuario> {
    return this.http
      .post<AuthResponse>('/api/v1/auth/login', credenciales, { withCredentials: true })
      .pipe(
        tap((respuesta) => this.aplicar(respuesta)),
        map((respuesta) => respuesta.usuario),
      );
  }

  registrar(datos: RegistroRequest): Observable<Usuario> {
    return this.http
      .post<AuthResponse>('/api/v1/auth/register', datos, { withCredentials: true })
      .pipe(
        tap((respuesta) => this.aplicar(respuesta)),
        map((respuesta) => respuesta.usuario),
      );
  }

  /**
   * Renueva el access token con la cookie HttpOnly.
   * Single-flight: si hay 5 requests que reciben 401 a la vez, se hace UN refresh.
   */
  refrescar(): Observable<string | null> {
    if (!this.refresco) {
      this.refresco = firstValueFrom(
        this.http.post<AuthResponse>('/api/v1/auth/refresh', {}, { withCredentials: true }).pipe(
          tap((respuesta) => this.aplicar(respuesta)),
          map((respuesta) => respuesta.accessToken),
          catchError(() => {
            this.limpiar();
            return of(null);
          }),
        ),
      ).finally(() => {
        this.refresco = null;
      });
    }
    return from(this.refresco);
  }

  cerrarSesion(): Observable<void> {
    return this.http.post<void>('/api/v1/auth/logout', {}, { withCredentials: true }).pipe(
      catchError(() => of(void 0)),
      finalize(() => this.limpiar()),
    );
  }

  /**
   * Restaura la sesión al cargar la SPA (antes de activar rutas).
   * Si no hay cookie válida, la app simplemente arranca como anónima.
   */
  async inicializar(): Promise<void> {
    await firstValueFrom(this.refrescar().pipe(catchError(() => of(null))));
  }

  /** Refresca el usuario desde el backend (p. ej. tras crear el perfil). */
  sincronizarUsuario(): Observable<Usuario> {
    return this.http.get<Usuario>('/api/v1/auth/me').pipe(
      tap((usuario) => this.usuarioActual.set(usuario)),
      catchError((error) => {
        if ((error as { status?: number })?.status === 401) {
          this.limpiar();
        }
        return throwError(() => error);
      }),
    );
  }

  /** Actualiza la sesión local sin volver a pedir /auth/me. */
  actualizarPerfilEnSesion(username: string): void {
    const actual = this.usuarioActual();
    if (!actual) {
      return;
    }
    this.usuarioActual.set({ ...actual, tienePerfil: true, username });
  }

  private aplicar(respuesta: AuthResponse): void {
    this.token.set(respuesta.accessToken);
    this.usuarioActual.set(respuesta.usuario);
  }

  private limpiar(): void {
    this.token.set(null);
    this.usuarioActual.set(null);
  }
}
