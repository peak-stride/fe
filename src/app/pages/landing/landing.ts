import { Component, inject, OnInit, signal } from '@angular/core';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-landing',
  imports: [],
  templateUrl: './landing.html',
  styleUrl: './landing.scss',
})
export class Landing implements OnInit {
  private readonly apiService = inject(ApiService);

  protected readonly stravaOauthUrl = signal('');

  ngOnInit(): void {
    this.apiService.getStravaOauthUrl().subscribe(({ url }) => {
      this.stravaOauthUrl.set(url);
    });
  }
}
