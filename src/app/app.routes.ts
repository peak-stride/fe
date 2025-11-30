import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/landing/landing').then((m) => m.Landing),
  },
  {
    path: 'chats',
    loadComponent: () => import('./pages/chats/chats').then((m) => m.Chats),
    canActivate: [authGuard],
    children: [
      {
        path: '',
        loadComponent: () => import('./pages/chats-empty/chats-empty').then((m) => m.ChatsEmpty),
      },
      {
        path: ':sessionId',
        loadComponent: () => import('./pages/chat/chat').then((m) => m.Chat),
      },
      {
        path: '**',
        redirectTo: '',
      },
    ],
  },
  {
    path: 'settings',
    loadComponent: () => import('./pages/settings/settings').then((m) => m.Settings),
    canActivate: [authGuard],
  },
  {
    path: 'strava/oauth/callback',
    loadComponent: () =>
      import('./pages/strava-callback/strava-callback').then((m) => m.StravaCallback),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
