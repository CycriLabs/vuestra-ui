import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ChatPanel } from './chat-panel';
import { ChatMessageDto } from './types';

@Component({
  selector: 'eamx-chat',
  imports: [ChatPanel],
  template: ` <eamx-chat-panel [messages]="messages()" /> `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Chat {
  readonly messages = input.required<ChatMessageDto[]>();
}
