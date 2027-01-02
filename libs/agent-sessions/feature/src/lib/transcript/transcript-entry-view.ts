import { Component, computed, input, signal } from '@angular/core';
import { DateTimeDisplayComponent } from '@vuestra/components/date-time-display';
import { Icon } from '@vuestra/components/icon';
import { Tag } from '@vuestra/components/tag';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { DateFormatOptions } from '@vuestra/core/l10n';
import { TranscriptEntry } from '../model/transcript';
import { ShownEntry } from '../model/transcript-filter';
import { LongText } from './long-text';
import { MessageText } from './message-text';
import { NearbyText } from './nearby-text';
import { TranscriptLink } from './transcript-link';

/** Characters of each value of a tool call that are shown at first. */
const MAX_INPUT = 1_000;
/** Characters of the content in the line of a collapsed entry. */
const MAX_PREVIEW = 200;

const ICONS: Record<TranscriptEntry['kind'], string> = {
  user: 'person',
  automatic: 'notifications',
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
    MessageText,
    NearbyText,
    TranscriptLink,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'agentSessions.transcript'">
      @let entry = item().entry;
      @if (item().before; as text) {
        <nearby-text class="mb-2" place="before" [text]="text" />
      }
      @if (collapsible(); as content) {
        <div class="flex flex-wrap items-center justify-end">
          <button
            class="text-muted-foreground hover:bg-muted flex min-w-72 flex-1 cursor-pointer items-center gap-2 rounded-md px-4 py-1.5 text-left text-sm"
            type="button"
            [attr.aria-expanded]="expanded()"
            (click)="expanded.set(!expanded())"
          >
            <vx-icon aria-hidden="true" size="s">
              {{ expanded() ? 'expand_more' : 'chevron_right' }}
            </vx-icon>
            <vx-icon aria-hidden="true" size="s">{{ icon() }}</vx-icon>
            <span class="text-foreground shrink-0">
              @switch (entry.kind) {
                @case ('toolResult') {
                  {{
                    entry.tool
                      ? t('toolResultOf', { tool: entry.tool })
                      : t('toolResult')
                  }}
                }
                @case ('other') {
                  {{ entry.type ?? t('invalidLine') }}
                }
                @default {
                  {{ t(entry.kind) }}
                }
              }
            </span>
            @if (entry.kind === 'toolResult' && entry.failed) {
              <vx-tag outline variant="error">{{ t('failed') }}</vx-tag>
            }
            <span class="min-w-0 flex-1 truncate font-mono text-xs">
              {{ expanded() ? '' : content.preview }}
            </span>
            <span class="shrink-0 text-xs tabular-nums">
              <vx-date-time [date]="entry.time" [options]="timeFormat" />
            </span>
          </button>
          @if (linked()) {
            <transcript-link [position]="item().position" />
          }
        </div>
        @if (expanded()) {
          <long-text
            class="bg-muted mt-1 rounded-md p-3"
            [text]="content.text() || t('noContent')"
          />
        }
      } @else {
        <div
          class="rounded-md border px-4 py-3"
          [class.bg-muted]="entry.kind === 'user'"
        >
          <div class="mb-2 flex flex-wrap items-center gap-x-2 text-sm">
            <vx-icon aria-hidden="true" size="s">{{ icon() }}</vx-icon>
            <span class="min-w-24 flex-1 font-semibold break-words">
              {{ entry.kind === 'toolCall' ? entry.tool : t(entry.kind) }}
            </span>
            <span class="text-muted-foreground text-xs tabular-nums">
              <vx-date-time [date]="entry.time" [options]="timeFormat" />
            </span>
            @if (linked()) {
              <transcript-link [position]="item().position" />
            }
          </div>
          @if (entry.kind === 'toolCall') {
            <dl class="flex flex-col gap-2">
              @for (value of entry.input; track $index) {
                <div>
                  <dt class="text-muted-foreground text-xs">
                    {{ value.name }}
                  </dt>
                  <dd><long-text [limit]="maxInput" [text]="value.value" /></dd>
                </div>
              }
            </dl>
          } @else if ('text' in entry) {
            <message-text [text]="entry.text" />
          }
        </div>
      }
      @if (item().after; as text) {
        <nearby-text class="mt-2" place="after" [text]="text" />
      }
    </ng-container>
  `,
  host: {
    class: 'block scroll-mt-4 rounded-md',
    // inside, as the block around it clips what is outside
    '[class]': "marked() ? 'outline-primary outline-2 -outline-offset-2' : ''",
    '[attr.aria-current]': 'marked() || null',
    // keeps the texts with their message, apart from those of the next one
    '[class.not-last:mb-6]': 'item().before || item().after',
  },
})
export class TranscriptEntryView {
  readonly item = input.required<ShownEntry>();
  /** Shows a link to the place of the entry in the full transcript. */
  readonly linked = input(false);
  /** Whether the entry stands out. */
  readonly marked = input(false);

  protected readonly maxInput = MAX_INPUT;
  protected readonly timeFormat = TIME_FORMAT;

  protected readonly expanded = signal(false);
  protected readonly icon = computed(() => ICONS[this.item().entry.kind]);
  /** The content behind the line; `null` for what is readable at once. */
  protected readonly collapsible = computed(() => {
    const { entry } = this.item();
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
