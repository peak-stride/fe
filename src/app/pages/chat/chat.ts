import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MarkdownComponent } from 'ngx-markdown';
import { ChatError, ChatService } from '../../services/chat.service';
import { Message } from '../../types/chat.types';

@Component({
  selector: 'app-chat',
  imports: [FormsModule, MarkdownComponent],
  templateUrl: './chat.html',
  styleUrl: './chat.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block relative h-full' },
})
export class Chat implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly chatService = inject(ChatService);

  protected readonly sessionId = signal<string>('');
  protected readonly messages = signal<Message[]>([]);
  protected readonly isLoading = signal(true);
  protected readonly isSending = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly messageInput = signal('');

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const sessionId = params.get('sessionId');
      if (sessionId) {
        this.sessionId.set(sessionId);
        this.loadMessages();
      }
    });
  }

  protected loadMessages(): void {
    this.isLoading.set(true);
    this.error.set(null);

    this.chatService.getMessages(this.sessionId()).subscribe({
      next: (messages) => {
        this.messages.set(messages);
        this.isLoading.set(false);
      },
      error: (err: ChatError) => {
        this.error.set(err.message);
        this.isLoading.set(false);
      },
    });
  }

  protected sendMessage(): void {
    const content = this.messageInput().trim();
    if (!content || this.isSending()) return;

    this.isSending.set(true);
    this.error.set(null);

    // Optimistically add user message
    const userMessage: Message = {
      id: crypto.randomUUID(),
      session_id: this.sessionId(),
      role: 'user',
      content,
      created_at: new Date().toISOString(),
    };
    this.messages.update((msgs) => [...msgs, userMessage]);
    this.messageInput.set('');

    this.chatService.sendMessage(this.sessionId(), content).subscribe({
      next: (response) => {
        this.messages.update((msgs) => [...msgs, response]);
        this.isSending.set(false);
      },
      error: (err: ChatError) => {
        // Remove the optimistic user message on error
        this.messages.update((msgs) => msgs.filter((m) => m.id !== userMessage.id));
        this.messageInput.set(content);
        this.error.set(err.message);
        this.isSending.set(false);
      },
    });
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }
}
