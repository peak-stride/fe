import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-chats-empty',
  imports: [],
  templateUrl: './chats-empty.html',
  styleUrl: './chats-empty.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChatsEmpty {}
