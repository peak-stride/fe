import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Skip auth header for auth endpoints to avoid circular issues
  if (req.url.includes('/auth/') || req.url.includes('/strava/')) {
    return next(req);
  }

  // Only add Authorization header for authenticated requests
  const accessToken = authService.getAccessToken();
  const authenticatedReq = accessToken
    ? req.clone({
        setHeaders: {
          Authorization: `JWT ${accessToken}`,
        },
      })
    : req;

  return next(authenticatedReq).pipe(
    catchError((error: HttpErrorResponse) => {
      // Only handle 401 errors
      if (error.status !== 401) {
        return throwError(() => error);
      }

      // Check if we can refresh the token
      if (!authService.isRefreshTokenValid()) {
        authService.clearTokens();
        router.navigate(['/']);
        return throwError(() => error);
      }

      // Attempt to refresh the token
      return authService.refreshTokens().pipe(
        switchMap(() => {
          // Retry the original request with the new token from storage
          const newAccessToken = authService.getAccessToken();
          const retryReq = req.clone({
            setHeaders: {
              Authorization: `JWT ${newAccessToken}`,
            },
          });
          return next(retryReq);
        }),
        catchError((refreshError) => {
          // Refresh failed, clear tokens and redirect to login
          authService.clearTokens();
          router.navigate(['/']);
          return throwError(() => refreshError);
        })
      );
    })
  );
};

