import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { UserProfileStore } from '../../stores/user-profile.store';

@Component({
  selector: 'app-settings',
  imports: [FormsModule, RouterLink],
  templateUrl: './settings.html',
  styleUrl: './settings.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Settings {
  protected readonly userProfileStore = inject(UserProfileStore);

  protected readonly geminiApiKey = signal('');
  protected readonly originalGeminiApiKey = signal<string | null>(null);

  protected readonly hasChanges = computed(() => {
    const current = this.geminiApiKey();
    const original = this.originalGeminiApiKey();
    // Treat empty string and null as equivalent
    const normalizedCurrent = current.trim() || null;
    const normalizedOriginal = original?.trim() || null;
    return normalizedCurrent !== normalizedOriginal;
  });

  constructor() {
    // Sync the input with the store value when it loads or updates
    effect(() => {
      const storeKey = this.userProfileStore.geminiApiKey();
      const isUpdating = this.userProfileStore.isUpdating();

      // Only sync when not in the middle of an update
      if (!isUpdating) {
        if (storeKey !== null) {
          this.geminiApiKey.set(storeKey);
          this.originalGeminiApiKey.set(storeKey);
        } else if (this.userProfileStore.isLoaded()) {
          // User is loaded but has no API key
          this.geminiApiKey.set('');
          this.originalGeminiApiKey.set(null);
        }
      }
    });
  }

  protected saveGeminiApiKey(): void {
    if (!this.hasChanges() || this.userProfileStore.isUpdating()) return;

    const newKey = this.geminiApiKey().trim() || null;
    this.userProfileStore.updateProfile({ gemini_api_key: newKey });
  }
}
