import { Component, computed, input, linkedSignal } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { TranslocoPipe } from '@vuestra/core/i18n';
import { TranslocoDecimalPipe } from '@vuestra/core/l10n';

/** Number of characters that each click adds. */
const STEP = 50_000;

/**
 * Text as it is, without Markdown or HTML. Shows only the start of a long one,
 * as laying out hundreds of kilobytes at once would block the page.
 */
@Component({
  selector: 'long-text',
  imports: [Button, TranslocoDecimalPipe, TranslocoPipe],
  template: `
    <pre class="font-mono text-xs wrap-anywhere whitespace-pre-wrap">{{
      visible()
    }}</pre>
    @if (hidden(); as count) {
      <button
        size="sm"
        variant="link"
        vx-button
        (click)="shown.set(shown() + step)"
      >
        {{
          'agentSessions.transcript.more'
            | transloco: { count: count | translocoDecimal }
        }}
      </button>
    }
  `,
  host: { class: 'block min-w-0' },
})
export class LongText {
  readonly text = input.required<string>();
  /** Number of characters to show at first. */
  readonly limit = input(20_000);

  protected readonly step = STEP;
  protected readonly shown = linkedSignal({
    source: () => ({ text: this.text(), limit: this.limit() }),
    computation: ({ limit }) => limit,
  });
  protected readonly visible = computed(() =>
    this.text().slice(0, this.shown())
  );
  protected readonly hidden = computed(() =>
    Math.max(0, this.text().length - this.shown())
  );
}
