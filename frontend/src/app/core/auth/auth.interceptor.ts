import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from './auth.service';

/**
 * Adjunta el access token en memoria. Si expira (401), intenta UN refresh
 * con la cookie HttpOnly y reintenta la petición original.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const token = auth.accessToken();
  const esRutaAuth = req.url.startsWith('/api/v1/auth/');
  const peticion = token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(peticion).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status !== 401 || esRutaAuth || !token) {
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
