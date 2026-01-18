import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { cva } from '../core/cva';
import { MarkdownToHtml } from '../markdown-to-html';
import { ChatMessageDto } from './types';

const variants = cva('block p-2', {
  variants: {
    variant: {
      USER: 'bg-card text-card-foreground w-full max-w-xl rounded-xl border',
      ASSISTANT: 'w-full',
    },
  },
  defaultVariants: {
    variant: 'ASSISTANT',
  },
});

@Component({
  selector: 'eamx-chat-message',
  imports: [MarkdownToHtml],
  template: ` <div [innerHTML]="message().content | markdownToHtml"></div> `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'computedClass()',
  },
})
export class ChatMessage {
  readonly message = input.required<ChatMessageDto>();

  protected readonly computedClass = computed(() =>
    variants({ variant: this.message().type })
  );
}
