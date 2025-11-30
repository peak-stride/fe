import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ChatError, ChatService } from '../../services/chat.service';
import { UserProfileStore } from '../../stores/user-profile.store';
import { Chat } from '../../types/chat.types';

@Component({
  selector: 'app-chats',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './chats.html',
  styleUrl: './chats.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Chats implements OnInit {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly chatService = inject(ChatService);
  protected readonly userProfileStore = inject(UserProfileStore);

  protected readonly chats = signal<Chat[]>([]);
  protected readonly isLoading = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly isCreating = signal(false);

  ngOnInit(): void {
    this.loadChats();
  }

  protected loadChats(): void {
    this.isLoading.set(true);
    this.error.set(null);

    this.chatService.getChats().subscribe({
      next: (chats) => {
        this.chats.set(chats);
        this.isLoading.set(false);

        // Redirect to first chat if on exact /chats route and chats exist
        const isOnChatsRoot = this.router.url === '/chats';
        if (chats.length > 0 && isOnChatsRoot) {
          this.router.navigate(['/chats', chats[0].id], { replaceUrl: true });
        }
      },
      error: (err: ChatError) => {
        this.error.set(err.message);
        this.isLoading.set(false);
      },
    });
  }

  protected createNewChat(): void {
    if (this.isCreating()) return;

    this.isCreating.set(true);

    this.chatService.createChat().subscribe({
      next: (chat) => {
        this.chats.update((chats) => [chat, ...chats]);
        this.isCreating.set(false);
        this.router.navigate(['/chats', chat.id]);
      },
      error: (err: ChatError) => {
        this.error.set(err.message);
        this.isCreating.set(false);
      },
    });
  }
}
