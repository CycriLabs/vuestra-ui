import { Component, computed, input, signal } from '@angular/core';
import { DateTimeDisplayComponent } from '@vuestra/components/date-time-display';
import { Icon } from '@vuestra/components/icon';
import { Tag } from '@vuestra/components/tag';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { DateFormatOptions } from '@vuestra/core/l10n';
import { TranscriptEntry } from '../model/transcript';
import { UntrustedMarkdown } from '../shared/untrusted-markdown';
import { LongText } from './long-text';

/** Longest message in characters that is shown as Markdown. */
const MAX_MARKDOWN = 20_000;
/** Characters of each value of a tool call that are shown at first. */
const MAX_INPUT = 1_000;
/** Characters of the content in the line of a collapsed entry. */
const MAX_PREVIEW = 200;

const ICONS: Record<TranscriptEntry['kind'], string> = {
  user: 'person',
  agent: 'smart_toy',
  toolCall: 'build',
  toolResult: 'output',
  thinking: 'psychology',
  other: 'data_object',
};

const TIME_FORMAT: DateFormatOptions = {
  dateStyle: 'short',
  timeStyle: 'medium',
};

/**
 * An entry of a transcript. Messages and tool calls are readable at once;
 * everything else is one line that opens its content.
 */
@Component({
  selector: 'transcript-entry-view',
  imports: [
    TranslocoDirective,
    DateTimeDisplayComponent,
    Icon,
    Tag,
    LongText,
    UntrustedMarkdown,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'agentSessions.transcript'">
      @let item = entry();
      @if (collapsible(); as content) {
        <button
          class="text-muted-foreground hover:bg-muted flex w-full cursor-pointer items-center gap-2 rounded-md px-4 py-1.5 text-left text-sm"
          type="button"
          [attr.aria-expanded]="expanded()"
          (click)="expanded.set(!expanded())"
        >
          <vx-icon aria-hidden="true" size="s">
            {{ expanded() ? 'expand_more' : 'chevron_right' }}
          </vx-icon>
          <vx-icon aria-hidden="true" size="s">{{ icon() }}</vx-icon>
          <span class="text-foreground shrink-0">
            @switch (item.kind) {
              @case ('toolResult') {
                {{
                  item.tool
                    ? t('toolResultOf', { tool: item.tool })
                    : t('toolResult')
                }}
              }
              @case ('other') {
                {{ item.type ?? t('invalidLine') }}
              }
              @default {
                {{ t(item.kind) }}
              }
            }
          </span>
          @if (item.kind === 'toolResult' && item.failed) {
            <vx-tag outline variant="error">{{ t('failed') }}</vx-tag>
          }
          <span class="min-w-0 flex-1 truncate font-mono text-xs">
            {{ expanded() ? '' : content.preview }}
          </span>
          <span class="shrink-0 text-xs tabular-nums">
            <vx-date-time [date]="item.time" [options]="timeFormat" />
          </span>
        </button>
        @if (expanded()) {
          <long-text
            class="bg-muted mt-1 rounded-md p-3"
            [text]="content.text() || t('noContent')"
          />
        }
      } @else {
        <div
          class="rounded-md border px-4 py-3"
          [class.bg-muted]="item.kind === 'user'"
        >
          <div class="mb-2 flex items-center gap-2 text-sm">
            <vx-icon aria-hidden="true" size="s">{{ icon() }}</vx-icon>
            <span class="min-w-0 flex-1 font-semibold break-words">
              {{ item.kind === 'toolCall' ? item.tool : t(item.kind) }}
            </span>
            <span class="text-muted-foreground text-xs tabular-nums">
              <vx-date-time [date]="item.time" [options]="timeFormat" />
            </span>
          </div>
          @if (item.kind === 'toolCall') {
            <dl class="flex flex-col gap-2">
              @for (value of item.input; track $index) {
                <div>
                  <dt class="text-muted-foreground text-xs">
                    {{ value.name }}
                  </dt>
                  <dd><long-text [limit]="maxInput" [text]="value.value" /></dd>
                </div>
              }
            </dl>
          } @else if (item.kind === 'user' || item.kind === 'agent') {
            @if (item.text.length > maxMarkdown) {
              <long-text [text]="item.text" />
            } @else {
              <untrusted-markdown [content]="item.text" />
            }
          }
        </div>
      }
    </ng-container>
  `,
  host: { class: 'block' },
})
export class TranscriptEntryView {
  readonly entry = input.required<TranscriptEntry>();

  protected readonly maxMarkdown = MAX_MARKDOWN;
  protected readonly maxInput = MAX_INPUT;
  protected readonly timeFormat = TIME_FORMAT;

  protected readonly expanded = signal(false);
  protected readonly icon = computed(() => ICONS[this.entry().kind]);
  /** The content behind the line; `null` for what is readable at once. */
  protected readonly collapsible = computed(() => {
    const entry = this.entry();
    switch (entry.kind) {
      case 'thinking':
      case 'toolResult':
        return {
          preview: entry.text.slice(0, MAX_PREVIEW),
          text: () => entry.text,
        };
      case 'other':
        return {
          preview: entry.raw.slice(0, MAX_PREVIEW),
          text: () => formatJson(entry.raw),
        };
      default:
        return null;
    }
  });
}

/** Indents JSON; anything else stays as it is. */
function formatJson(raw: string): string {
  try {
    return JSON.stringify(JSON.parse(raw), null, 2);
  } catch {
    return raw;
  }
}
