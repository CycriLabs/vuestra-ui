import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { AvatarComponent } from '../avatar';
import { cva } from '../core/cva';
import { ChatMessageDto } from './types';

const variants = cva('block pb-6', {
  variants: {
    variant: {
      USER: 'self-end',
      ASSISTANT: '',
    },
  },
  defaultVariants: {
    variant: 'ASSISTANT',
  },
});

@Component({
  selector: 'eamx-chat-message-container',
  imports: [AvatarComponent],
  template: `
    <div class="flex gap-2">
      @if (message().type === 'ASSISTANT') {
        <eamx-avatar color="red" label="A" shape="circle" />
      }
      <ng-content />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'computedClass()',
  },
})
export class ChatMessageContainer {
  readonly message = input.required<ChatMessageDto>();

  protected readonly computedClass = computed(() =>
    variants({ variant: this.message().type })
  );
}
