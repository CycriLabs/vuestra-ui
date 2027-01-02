import { Component, computed, inject, input } from '@angular/core';
import { TokenUsageDto } from '@vuestra/agent-sessions/api';
import { Tooltip } from '@vuestra/components/tooltip';
import { TranslocoDirective } from '@vuestra/core/i18n';
import {
  TranslocoDecimalPipe,
  TranslocoLocaleService,
} from '@vuestra/core/l10n';
import { TOKEN_KINDS, totalTokens } from '../model/tokens';

// transloco-locale passes the options on to Intl.NumberFormat, but its type
// lacks the notation
const COMPACT: Intl.NumberFormatOptions = {
  notation: 'compact',
  maximumFractionDigits: 1,
};

/**
 * The sum of the tokens of a session in short form, e.g. `1.2M`, with the
 * single numbers in a tooltip, also for the keyboard and screen readers.
 */
@Component({
  selector: 'session-tokens',
  imports: [Tooltip, TranslocoDecimalPipe, TranslocoDirective],
  template: `
    <ng-container *transloco="let t; prefix: 'agentSessions.metadata.tokens'">
      @if (total() === null) {
        —
      } @else {
        <!-- a text, as only that becomes the description for screen readers -->
        <span
          class="focus-visible:ring-ring rounded-sm whitespace-nowrap tabular-nums focus-visible:ring-2 focus-visible:outline-none"
          tabindex="0"
          vxTooltipPanelClass="whitespace-pre-line tabular-nums"
          [vxTooltip]="numbers(t)"
          >{{ total() | translocoDecimal: compact }}</span
        >
      }
    </ng-container>
  `,
})
export class SessionTokens {
  readonly usage = input.required<TokenUsageDto | null | undefined>();

  private readonly localeService = inject(TranslocoLocaleService);

  protected readonly compact = COMPACT;
  protected readonly total = computed(() => totalTokens(this.usage()));

  /** All numbers in full, one per line. */
  protected numbers(t: (key: string) => string): string {
    return TOKEN_KINDS.map(kind => {
      const value = this.usage()?.[kind];
      const text =
        typeof value === 'number'
          ? this.localeService.localizeNumber(value, 'decimal')
          : t('none');
      return `${t(kind)}: ${text}`;
    }).join('\n');
  }
}
