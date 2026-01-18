import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ChatMessage } from './chat-message';
import { ChatMessageContainer } from './chat-message-container';
import { ChatMessageDto } from './types';

@Component({
  selector: 'eamx-chat-panel',
  imports: [ChatMessageContainer, ChatMessage],
  template: `
    <div class="flex w-full max-w-3xl flex-col">
      @for (message of this.messages(); track message.id) {
        <eamx-chat-message-container [message]="message">
          <eamx-chat-message [message]="message" />
        </eamx-chat-message-container>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'flex w-full justify-center p-4',
  },
})
export class ChatPanel {
  readonly messages = input.required<ChatMessageDto[]>();
}
