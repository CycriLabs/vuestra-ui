import {
  afterRenderEffect,
  Component,
  computed,
  ElementRef,
  inject,
  input,
} from '@angular/core';
import { Avatar } from '../avatar';
import { ChatMessage } from './chat-message';
import { ChatMessageDto, ChatParticipant } from './types';

/** Colors of participants without a color of their own, in order. */
export const CHAT_COLORS = [
  '#0284c7',
  '#7c3aed',
  '#059669',
  '#ea580c',
  '#db2777',
  '#0891b2',
  '#ca8a04',
  '#dc2626',
] as const;

/** Distance from the bottom up to which new messages scroll into view. */
const STICK_THRESHOLD = 32;

interface MessageView {
  readonly message: ChatMessageDto;
  readonly author: ChatParticipant;
  readonly outgoing: boolean;
  readonly first: boolean;
  readonly color: string | undefined;
}

/**
 * A conversation of two or more participants, e.g. between users or between
 * a user and an assistant. Messages of `self` are shown on the right, those of
 * all other participants on the left, each in a color of their own. The
 * content of a message is rendered as markdown.
 *
 * The chat scrolls itself and keeps the newest message in view as long as it
 * is scrolled to the bottom, so give it a height. Content is shown while there
 * are no messages, e.g. an empty state.
 *
 * @example
 * <vx-chat
 *   class="h-96"
 *   self="me"
 *   [messages]="messages()"
 *   [participants]="participants"
 *   [typing]="answering() ? ['bot'] : []"
 * />
 */
@Component({
  selector: 'vx-chat',
  imports: [Avatar, ChatMessage],
  template: `
    @for (view of views(); track view.message.id) {
      <vx-chat-message
        [author]="view.author"
        [color]="view.color"
        [first]="view.first"
        [message]="view.message"
        [outgoing]="view.outgoing"
        [timeFormat]="timeFormat()"
      />
    } @empty {
      <ng-content />
    }
    @for (participant of typingParticipants(); track participant.id) {
      <div
        class="mt-3 flex items-start gap-2"
        role="status"
        [attr.aria-label]="participant.name + ' ' + typingLabel()"
      >
        <vx-avatar
          aria-hidden="true"
          shape="circle"
          shortLabel
          [color]="colors().get(participant.id)"
          [icon]="participant.icon"
          [image]="participant.image"
          [label]="participant.name"
        />
        <div
          aria-hidden="true"
          class="vx-chat-typing bg-muted flex gap-1 rounded-2xl rounded-tl-sm px-3 py-3"
        >
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
    }
  `,
  styles: `
    .vx-chat-typing span {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background-color: currentColor;
      opacity: 0.4;
      animation: vx-chat-typing 1.2s infinite ease-in-out;

      &:nth-child(2) {
        animation-delay: 0.2s;
      }
      &:nth-child(3) {
        animation-delay: 0.4s;
      }
    }

    @keyframes vx-chat-typing {
      0%,
      60%,
      100% {
        opacity: 0.4;
        transform: translateY(0);
      }
      30% {
        opacity: 1;
        transform: translateY(-3px);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .vx-chat-typing span {
        animation: none;
      }
    }
  `,
  host: {
    class: 'vx-chat flex flex-col overflow-y-auto px-4 pt-1 pb-4',
    role: 'log',
    tabindex: '0',
    '[attr.aria-label]': 'label()',
    '(scroll)': 'onScroll()',
  },
})
export class Chat {
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly messages = input.required<readonly ChatMessageDto[]>();
  /** Name, color and avatar of the authors of the messages. */
  readonly participants = input<readonly ChatParticipant[]>([]);
  /** Id of the local participant, whose messages are shown on the right. */
  readonly self = input<string | null>(null);
  /** Ids of participants currently writing a message. */
  readonly typing = input<readonly string[]>([]);
  /** Accessible label of the conversation. */
  readonly label = input('Conversation');
  /** Name of the local participant if it isn't one of the participants. */
  readonly selfLabel = input('You');
  /** Accessible label appended to the name of a typing participant. */
  readonly typingLabel = input('is typing');
  /** Angular date format of the message timestamps. */
  readonly timeFormat = input('shortTime');

  private readonly participantsById = computed(
    () => new Map(this.participants().map(p => [p.id, p]))
  );
  /** Color per participant; the local participant has no default color. */
  protected readonly colors = computed(() => {
    const colors = new Map<string, string>();
    const ids = [
      ...this.participants().map(p => p.id),
      ...this.messages().map(m => m.author),
      ...this.typing(),
    ];
    let next = 0;
    for (const id of ids) {
      if (colors.has(id)) {
        continue;
      }
      const color = this.participantsById().get(id)?.color;
      if (color) {
        colors.set(id, color);
      } else if (id !== this.self()) {
        colors.set(id, CHAT_COLORS[next++ % CHAT_COLORS.length]);
      }
    }
    return colors;
  });
  protected readonly views = computed<MessageView[]>(() =>
    this.messages().map((message, index, messages) => ({
      message,
      author: this.participant(message.author),
      outgoing: message.author === this.self(),
      first: messages[index - 1]?.author !== message.author,
      color: this.colors().get(message.author),
    }))
  );
  protected readonly typingParticipants = computed(() =>
    this.typing().map(id => this.participant(id))
  );

  private stickToBottom = true;
  private lastMessageId: string | undefined;

  constructor() {
    afterRenderEffect({
      write: () => {
        const last = this.messages().at(-1);
        this.typing();
        const isNew = !!last && last.id !== this.lastMessageId;
        this.lastMessageId = last?.id;
        // keep the newest message in view, unless scrolled up to read older
        // ones; a new message of the local participant always scrolls down
        if (this.stickToBottom || (isNew && last?.author === this.self())) {
          this.scrollToBottom();
        }
      },
    });
  }

  /** Scrolls to the newest message. */
  scrollToBottom() {
    const element = this.element.nativeElement;
    element.scrollTop = element.scrollHeight;
    this.stickToBottom = true;
  }

  protected onScroll() {
    const { scrollHeight, scrollTop, clientHeight } =
      this.element.nativeElement;
    this.stickToBottom =
      scrollHeight - scrollTop - clientHeight <= STICK_THRESHOLD;
  }

  private participant(id: string): ChatParticipant {
    return (
      this.participantsById().get(id) ?? {
        id,
        name: id === this.self() ? this.selfLabel() : id,
      }
    );
  }
}
