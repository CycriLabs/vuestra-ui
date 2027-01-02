import { Component, computed, input, signal } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { Icon } from '@vuestra/components/icon';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { AgentText } from '../model/transcript-filter';
import { MessageText } from './message-text';
import { TranscriptLink } from './transcript-link';

/** Size of a text that is shown completely: a few lines. */
const MAX_LENGTH = 300;
const MAX_LINES = 3;

/** What the agent wrote before or after a message of the user. */
@Component({
  selector: 'nearby-text',
  imports: [Button, Icon, TranslocoDirective, MessageText, TranscriptLink],
  template: `
    <ng-container *transloco="let t; prefix: 'agentSessions.transcript'">
      <div class="flex flex-wrap items-center gap-x-2">
        <vx-icon aria-hidden="true" size="s">smart_toy</vx-icon>
        <span class="text-xs">{{ t('context.' + place()) }}</span>
        @if (preview() !== null) {
          <button
            class="ml-auto"
            size="sm"
            variant="link"
            vx-button
            [attr.aria-expanded]="expanded()"
            (click)="expanded.set(!expanded())"
          >
            {{ t(expanded() ? 'context.collapse' : 'context.expand') }}
          </button>
        }
        <transcript-link
          [class.ml-auto]="preview() === null"
          [position]="text().position"
        />
      </div>
      @if (preview() === null || expanded()) {
        <message-text [text]="text().text" />
      } @else {
        <p class="text-sm break-words">{{ preview() }}</p>
      }
    </ng-container>
  `,
  host: { class: 'text-muted-foreground block border-l-2 py-1 pl-4' },
})
export class NearbyText {
  readonly text = input.required<AgentText>();
  readonly place = input.required<'before' | 'after'>();

  protected readonly expanded = signal(false);
  /** The start of the text in one paragraph; `null` for a short text. */
  protected readonly preview = computed(() => {
    const { text } = this.text();
    if (text.length <= MAX_LENGTH && text.split('\n').length <= MAX_LINES) {
      return null;
    }
    const start = text.slice(0, MAX_LENGTH).replace(/\s+/g, ' ');
    return text.length > MAX_LENGTH ? `${start.trimEnd()}…` : start;
  });
}
