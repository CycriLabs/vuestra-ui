import { Component, computed, input, output } from '@angular/core';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { BudgetSuggestionDto } from '@vuestra/finances/api';
import { TranslocoCurrencyPipe } from '@vuestra/core/l10n';

const PERIODS = [3, 6, 12] as const;

/**
 * Historical average and median of an amount over the last 3, 6 and 12
 * months. Clicking a value picks it, nothing is applied automatically.
 */
@Component({
  selector: 'budget-suggestions',
  imports: [TranslocoCurrencyPipe, TranslocoDirective],
  template: `
    <div
      *transloco="let t; prefix: 'finances.sec-budgets'"
      class="flex flex-col gap-1.5"
    >
      <span class="text-muted-foreground text-xs">
        @if (suggestion()?.months) {
          {{ t('suggestions-hint', { months: suggestion()?.months }) }}
        } @else {
          {{ t('suggestions-empty') }}
        }
      </span>
      @if (suggestion()?.months) {
        <div
          class="grid grid-cols-[auto_repeat(3,1fr)] items-center gap-1 text-sm"
        >
          <span></span>
          @for (period of periods; track period) {
            <span class="text-muted-foreground text-center text-xs">
              {{ t('months-short', { months: period }) }}
            </span>
          }
          @for (row of rows(); track row.key) {
            <span class="text-muted-foreground pr-2 text-xs">{{
              t(row.key)
            }}</span>
            @for (value of row.values; track $index) {
              <button
                class="hover:bg-muted rounded-md border px-2 py-1 tabular-nums disabled:opacity-50"
                type="button"
                [disabled]="value === null"
                (click)="pick(value)"
              >
                {{
                  value === null
                    ? '–'
                    : (value | translocoCurrency: 'symbol' : {} : currency())
                }}
              </button>
            }
          }
        </div>
      }
    </div>
  `,
})
export class BudgetSuggestions {
  readonly suggestion = input.required<BudgetSuggestionDto | null>();
  readonly currency = input.required<string>();

  readonly picked = output<number>();

  protected readonly periods = PERIODS;
  protected readonly rows = computed(() => {
    const suggestion = this.suggestion();
    return [
      {
        key: 'average',
        values: PERIODS.map(
          period => suggestion?.[`average${period}Months`] ?? null
        ),
      },
      {
        key: 'median',
        values: PERIODS.map(
          period => suggestion?.[`median${period}Months`] ?? null
        ),
      },
    ];
  });

  protected pick(value: number | null) {
    if (value !== null) {
      this.picked.emit(Math.round(value * 100) / 100);
    }
  }
}
