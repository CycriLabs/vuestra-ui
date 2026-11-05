import { DatePipe } from '@angular/common';
import {
  booleanAttribute,
  Component,
  computed,
  input,
  ViewEncapsulation,
} from '@angular/core';
import { Avatar } from '../avatar';
import { cva } from '../core';
import { MarkdownToHtml } from '../markdown-to-html';
import { ChatMessageDto, ChatParticipant } from './types';

const bubbleVariants = cva(
  'vx-chat-content max-w-full rounded-2xl px-3 py-2 text-sm break-words',
  {
    variants: {
      outgoing: {
        true: 'rounded-tr-sm',
        false: 'rounded-tl-sm',
      },
      colored: {
        true: '',
        false: '',
      },
    },
    compoundVariants: [
      {
        outgoing: true,
        colored: false,
        class:
          'bg-(--chat-outgoing-background) text-(--chat-outgoing-foreground)',
      },
      {
        outgoing: false,
        colored: false,
        class: 'bg-(--chat-incoming-background)',
      },
    ],
  }
);

/**
 * A single message of a {@link Chat}: the bubble with the rendered markdown
 * content, plus avatar and name of the author on the first message of a group.
 */
@Component({
  selector: 'vx-chat-message',
  imports: [Avatar, DatePipe, MarkdownToHtml],
  template: `
    @if (!outgoing()) {
      <div aria-hidden="true" class="w-7 shrink-0">
        @if (first()) {
          <vx-avatar
            shape="circle"
            shortLabel
            [color]="color()"
            [icon]="author().icon"
            [image]="author().image"
            [label]="author().name"
          />
        }
      </div>
    }
    <div
      class="flex max-w-[80%] min-w-0 flex-col gap-0.5"
      [class.items-end]="outgoing()"
      [class.items-start]="!outgoing()"
    >
      <span
        class="px-1 text-xs font-medium"
        [class.sr-only]="outgoing() || !first()"
        [style.color]="outgoing() ? null : color()"
      >
        {{ author().name }}
      </span>
      <div
        [class]="bubbleClass()"
        [innerHTML]="message().content | markdownToHtml"
        [style]="bubbleStyle()"
      ></div>
      @if (message().timestamp; as timestamp) {
        <time
          class="text-muted-foreground px-1 text-xs"
          [attr.datetime]="datetime()"
        >
          {{ timestamp | date: timeFormat() }}
        </time>
      }
    </div>
  `,
  styles: `
    .vx-chat-content {
      > :first-child {
        margin-top: 0;
      }
      > :last-child {
        margin-bottom: 0;
      }
      p,
      ul,
      ol,
      pre,
      blockquote,
      table {
        margin: 0.5rem 0;
      }
      ul {
        list-style: disc;
        padding-left: 1.25rem;
      }
      ol {
        list-style: decimal;
        padding-left: 1.25rem;
      }
      a {
        text-decoration: underline;
      }
      code {
        font-family: monospace;
        color: inherit;
        font-size: 0.85em;
        padding: 0.1rem 0.25rem;
        border-radius: 0.25rem;
        background-color: color-mix(in srgb, currentColor 10%, transparent);
      }
      pre {
        overflow-x: auto;
        padding: 0.5rem;
        border-radius: 0.5rem;
        background-color: color-mix(in srgb, currentColor 8%, transparent);

        code {
          padding: 0;
          background: none;
        }
      }
      blockquote {
        padding-left: 0.75rem;
        border-left: 3px solid color-mix(in srgb, currentColor 30%, transparent);
      }
      h1,
      h2,
      h3,
      h4 {
        font-weight: 600;
        margin: 0.75rem 0 0.25rem;
      }
    }
  `,
  // the styles must reach the content rendered via innerHTML
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'flex items-start gap-2',
    role: 'article',
    '[class.flex-row-reverse]': 'outgoing()',
    '[style.margin-top]': "first() ? '0.75rem' : '0.125rem'",
  },
})
export class ChatMessage {
  readonly message = input.required<ChatMessageDto>();
  readonly author = input.required<ChatParticipant>();
  /** Written by the local participant; shown on the right. */
  readonly outgoing = input(false, { transform: booleanAttribute });
  /** First message of consecutive messages of the same author. */
  readonly first = input(true, { transform: booleanAttribute });
  readonly color = input<string | undefined>();
  readonly timeFormat = input('shortTime');

  protected readonly datetime = computed(() => {
    const timestamp = this.message().timestamp;
    const date = timestamp === undefined ? null : new Date(timestamp);
    return date && !isNaN(date.getTime()) ? date.toISOString() : null;
  });
  protected readonly bubbleClass = computed(() =>
    bubbleVariants({
      outgoing: this.outgoing(),
      colored: !!this.bubbleStyle(),
    })
  );
  protected readonly bubbleStyle = computed(() => {
    const color = this.color();
    // the local participant only gets a custom color if one is set explicitly
    if (!color || (this.outgoing() && !this.author().color)) {
      return '';
    }
    return `background-color: color-mix(in srgb, ${color} 14%, transparent);`;
  });
}
