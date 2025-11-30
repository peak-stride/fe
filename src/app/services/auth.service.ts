import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { catchError, finalize, map, Observable, shareReplay, throwError } from 'rxjs';
import { environment } from '../../environments/environment';

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
}

interface JwtPayload {
  exp: number;
  sub?: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = environment.apiBaseUrl;

  private readonly ACCESS_TOKEN_KEY = 'access_token';
  private readonly REFRESH_TOKEN_KEY = 'refresh_token';

  private refreshTokenInProgress$: Observable<AuthTokens> | null = null;

  readonly isAuthenticated = signal(this.hasTokens());

  getAccessToken(): string | null {
    return localStorage.getItem(this.ACCESS_TOKEN_KEY);
  }

  getRefreshToken(): string | null {
    return localStorage.getItem(this.REFRESH_TOKEN_KEY);
  }

  setTokens(tokens: AuthTokens): void {
    localStorage.setItem(this.ACCESS_TOKEN_KEY, tokens.access_token);
    localStorage.setItem(this.REFRESH_TOKEN_KEY, tokens.refresh_token);
    this.isAuthenticated.set(true);
  }

  clearTokens(): void {
    localStorage.removeItem(this.ACCESS_TOKEN_KEY);
    localStorage.removeItem(this.REFRESH_TOKEN_KEY);
    this.isAuthenticated.set(false);
  }

  hasTokens(): boolean {
    return !!this.getAccessToken() && !!this.getRefreshToken();
  }

  getUserId(): string | null {
    const accessToken = this.getAccessToken();
    if (!accessToken) return null;

    try {
      const payload = this.decodeJwtPayload(accessToken);
      return payload.sub ?? null;
    } catch {
      return null;
    }
  }

  isRefreshTokenValid(): boolean {
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) return false;

    try {
      const payload = this.decodeJwtPayload(refreshToken);
      // Check if token expires in more than 30 seconds
      return payload.exp * 1000 > Date.now() + 30000;
    } catch {
      return false;
    }
  }

  refreshTokens(): Observable<AuthTokens> {
    // If a refresh is already in progress, return the same observable
    // This prevents multiple simultaneous refresh requests
    if (this.refreshTokenInProgress$) {
      return this.refreshTokenInProgress$;
    }

    const accessToken = this.getAccessToken();
    const refreshToken = this.getRefreshToken();

    if (!accessToken || !refreshToken) {
      return throwError(() => new Error('No tokens available'));
    }

    this.refreshTokenInProgress$ = this.http
      .post<AuthTokens>(`${this.apiBaseUrl}/auth/refresh`, {
        access_token: accessToken,
        refresh_token: refreshToken,
      })
      .pipe(
        map((tokens) => {
          // Store tokens synchronously before emitting to subscribers
          this.setTokens(tokens);
          return tokens;
        }),
        // Share the observable so multiple subscribers get the same result
        // refCount: true ensures cleanup when all subscribers complete
        shareReplay({ bufferSize: 1, refCount: true }),
        finalize(() => {
          this.refreshTokenInProgress$ = null;
        }),
        catchError((error) => {
          this.clearTokens();
          return throwError(() => error);
        })
      );

    return this.refreshTokenInProgress$;
  }

  private decodeJwtPayload(token: string): JwtPayload {
    const parts = token.split('.');
    if (parts.length !== 3) {
      throw new Error('Invalid JWT format');
    }

    const payload = parts[1];
    const decoded = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(decoded);
  }
}

