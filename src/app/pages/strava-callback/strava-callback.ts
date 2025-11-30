import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { AuthService, AuthTokens } from '../../services/auth.service';

@Component({
  selector: 'app-strava-callback',
  imports: [],
  template: `
    <div class="min-h-screen bg-gray-50 flex items-center justify-center">
      <div class="text-center">
        @if (isLoading()) {
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
          <p class="mt-4 text-gray-600">Connecting to Strava...</p>
        }
        @if (error()) {
          <div class="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md">
            <h2 class="text-red-800 font-semibold text-lg mb-2">Authentication Failed</h2>
            <p class="text-red-600">{{ error() }}</p>
            <button
              (click)="redirectToHome()"
              class="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
            >
              Return to Home
            </button>
          </div>
        }
      </div>
    </div>
  `,
  styles: [],
})
export class StravaCallback implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly http = inject(HttpClient);
  private readonly authService = inject(AuthService);

  protected readonly isLoading = signal(true);
  protected readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      const code = params['code'];

      if (!code) {
        this.error.set('No authorization code received from Strava.');
        this.isLoading.set(false);
        return;
      }

      this.exchangeToken(code);
    });
  }

  private exchangeToken(code: string): void {
    this.http
      .post<AuthTokens>(`${environment.apiBaseUrl}/strava/oauth/exchange-token`, { code })
      .subscribe({
        next: (tokens) => {
          this.authService.setTokens(tokens);
          this.router.navigate(['/chats']);
        },
        error: (err) => {
          console.error('Token exchange failed:', err);
          this.error.set('Failed to authenticate with Strava. Please try again.');
          this.isLoading.set(false);
        },
      });
  }

  protected redirectToHome(): void {
    this.router.navigate(['/']);
  }
}

