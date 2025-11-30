import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = environment.apiBaseUrl;

  getStravaOauthUrl(): Observable<{url: string}> {
    return this.http.get<{url: string}>(`${this.apiBaseUrl}/strava/oauth/url`);
  }
}

