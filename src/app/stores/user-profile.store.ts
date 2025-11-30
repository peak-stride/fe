import { computed, inject } from '@angular/core';
import { patchState, signalStore, withComputed, withHooks, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { pipe, switchMap, tap } from 'rxjs';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { AuthService } from '../services/auth.service';
import { UpdateUserPayload, User } from '../types/user.types';

interface UserProfileState {
  user: User | null;
  isLoading: boolean;
  error: string | null;
  isUpdating: boolean;
  updateError: string | null;
}

const initialState: UserProfileState = {
  user: null,
  isLoading: false,
  error: null,
  isUpdating: false,
  updateError: null,
};

export const UserProfileStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withComputed((store) => ({
    firstName: computed(() => store.user()?.strava_athlete?.firstname ?? null),
    lastName: computed(() => store.user()?.strava_athlete?.lastname ?? null),
    fullName: computed(() => {
      const athlete = store.user()?.strava_athlete;
      if (!athlete) return null;
      return `${athlete.firstname} ${athlete.lastname}`.trim() || null;
    }),
    profileImage: computed(() => store.user()?.strava_athlete?.profile ?? null),
    geminiApiKey: computed(() => store.user()?.gemini_api_key ?? null),
    isLoaded: computed(() => store.user() !== null && !store.isLoading()),
  })),
  withMethods((store) => {
    const http = inject(HttpClient);
    const authService = inject(AuthService);
    const apiBaseUrl = environment.apiBaseUrl;

    const handleError = (error: HttpErrorResponse): string => {
      if (error.status === 0) {
        return 'Unable to connect to server. Please check your connection.';
      }
      if (error.error?.message) {
        return error.error.message;
      }
      return 'An unexpected error occurred. Please try again.';
    };

    return {
      loadProfile: rxMethod<void>(
        pipe(
          tap(() => patchState(store, { isLoading: true, error: null })),
          switchMap(() => {
            const userId = authService.getUserId();
            if (!userId) {
              patchState(store, { isLoading: false, error: 'User not authenticated' });
              throw new Error('User not authenticated');
            }
            return http.get<User>(`${apiBaseUrl}/users/${userId}`).pipe(
              tap({
                next: (user) => patchState(store, { user, isLoading: false, error: null }),
                error: (error: HttpErrorResponse) =>
                  patchState(store, { isLoading: false, error: handleError(error) }),
              })
            );
          })
        )
      ),

      updateProfile: rxMethod<UpdateUserPayload>(
        pipe(
          tap(() => patchState(store, { isUpdating: true, updateError: null })),
          switchMap((payload) => {
            const userId = authService.getUserId();
            if (!userId) {
              patchState(store, { isUpdating: false, updateError: 'User not authenticated' });
              throw new Error('User not authenticated');
            }
            return http.patch<User>(`${apiBaseUrl}/users/${userId}`, payload).pipe(
              tap({
                next: (user) =>
                  patchState(store, { user, isUpdating: false, updateError: null }),
                error: (error: HttpErrorResponse) =>
                  patchState(store, { isUpdating: false, updateError: handleError(error) }),
              })
            );
          })
        )
      ),

      clearProfile: () => patchState(store, initialState),

      clearUpdateError: () => patchState(store, { updateError: null }),
    };
  }),
  withHooks({
    onInit(store) {
      const authService = inject(AuthService);
      // Load profile if user is authenticated on store initialization
      if (authService.isAuthenticated()) {
        store.loadProfile();
      }
    },
  })
);

