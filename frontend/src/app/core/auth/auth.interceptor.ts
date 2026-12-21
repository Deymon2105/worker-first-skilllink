import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from './auth.service';

const RUTAS_AUTH_SIN_REFRESH = [
  '/api/v1/auth/login',
  '/api/v1/auth/register',
  '/api/v1/auth/refresh',
  '/api/v1/auth/logout',
];

/**
 * Adjunta el access token en memoria. Si expira (401), intenta UN refresh
 * con la cookie HttpOnly y reintenta la petición original.
 * /auth/me SÍ refresca; login/register/refresh/logout no (evita bucles/falsos refresh).
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const token = auth.accessToken();
  const omitirRefresh = RUTAS_AUTH_SIN_REFRESH.some((ruta) => req.url.startsWith(ruta));
  const peticion = token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(peticion).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status !== 401 || omitirRefresh || !token) {
        return throwError(() => error);
      }
      return auth.refrescar().pipe(
        switchMap((nuevoToken) => {
          if (!nuevoToken) {
            return throwError(() => error);
          }
          return next(
            req.clone({ setHeaders: { Authorization: `Bearer ${nuevoToken}` } }),
          );
        }),
      );
    }),
  );
};
