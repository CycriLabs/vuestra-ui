import { Component, computed, input, output } from '@angular/core';
import {
  ChartCenter,
  ChartComponent,
  ChartConfig,
  ChartData,
} from '@vuestra/charts';
import { Button } from '@vuestra/components/button';
import { Icon } from '@vuestra/components/icon';
import { Progress } from '@vuestra/components/progress';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { BudgetDto } from '@vuestra/finances/api';
import { TranslocoCurrencyPipe } from '@vuestra/core/l10n';

/** Size of the donut in pixels. */
const DONUT_SIZE = 192;

/** Color of the part of the planned spending the segments do not cover. */
const REMAINING_COLOR = 'var(--muted)';

function percentage(actual: number, planned: number | undefined): number {
  if (!planned) {
    return actual > 0 ? 100 : 0;
  }
  return Math.min(100, (actual / planned) * 100);
}

/**
 * Totals of a month: what was spent and earned compared to the plan, and how
 * much of the planned spending is allocated to categories.
 */
@Component({
  selector: 'budget-summary',
  imports: [
    TranslocoCurrencyPipe,
    Button,
    Icon,
    Progress,
    TranslocoDirective,
    ChartCenter,
    ChartComponent,
  ],
  template: `
    <div
      *transloco="let t; prefix: 'finances.sec-budgets'"
      class="flex flex-col gap-5"
    >
      <vc-chart
        class="mx-auto w-fit"
        [config]="donutConfig"
        [data]="donutData()"
        [height]="donutSize"
        [label]="t('spending')"
        [width]="donutSize"
      >
        <div class="flex flex-col items-center" vcChartCenter>
          @if (planned()) {
            <span class="text-muted-foreground text-xs">
              {{ t(overspent() ? 'over-budget' : 'available-to-spend') }}
            </span>
            <span
              class="text-xl font-semibold tabular-nums"
              [class.text-destructive]="overspent()"
            >
              {{
                absoluteAvailable()
                  | translocoCurrency: 'symbol' : {} : budget().currency
              }}
            </span>
          } @else {
            <span class="text-muted-foreground text-xs">{{ t('spent') }}</span>
            <span class="text-xl font-semibold tabular-nums">
              {{
                budget().actualSpending
                  | translocoCurrency: 'symbol' : {} : budget().currency
              }}
            </span>
          }
        </div>
      </vc-chart>

      <div class="flex flex-col gap-1.5">
        <div class="flex items-baseline justify-between gap-2">
          <span class="text-sm font-medium">{{ t('spending') }}</span>
          <span class="text-sm tabular-nums">
            {{
              budget().actualSpending
                | translocoCurrency: 'symbol' : {} : budget().currency
            }}
            @if (planned()) {
              <span class="text-muted-foreground">
                /
                {{
                  budget().budgetedSpending
                    | translocoCurrency: 'symbol' : {} : budget().currency
                }}
              </span>
            }
          </span>
        </div>
        <vx-progress
          size="s"
          [percentage]="spendingPercentage()"
          [type]="overspent() ? 'error' : 'primary'"
        />
      </div>

      <div class="flex flex-col gap-1.5">
        <div class="flex items-baseline justify-between gap-2">
          <span class="text-sm font-medium">{{ t('income') }}</span>
          <span class="text-sm tabular-nums">
            {{
              budget().actualIncome
                | translocoCurrency: 'symbol' : {} : budget().currency
            }}
            @if (budget().expectedIncome) {
              <span class="text-muted-foreground">
                /
                {{
                  budget().expectedIncome
                    | translocoCurrency: 'symbol' : {} : budget().currency
                }}
              </span>
            }
          </span>
        </div>
        <vx-progress
          size="s"
          type="success"
          [percentage]="incomePercentage()"
        />
      </div>

      @if (planned()) {
        <div
          class="flex items-center justify-between gap-2 rounded-md border px-3 py-2 text-sm"
          [class.border-destructive]="overAllocated()"
        >
          <span>
            {{ t(overAllocated() ? 'over-allocated' : 'to-allocate') }}
          </span>
          <span
            class="font-medium tabular-nums"
            [class.text-destructive]="overAllocated()"
          >
            {{
              absoluteToAllocate()
                | translocoCurrency: 'symbol' : {} : budget().currency
            }}
          </span>
        </div>
      }

      <button variant="outline" vx-button (click)="edit.emit()">
        <vx-icon>{{ planned() ? 'edit' : 'savings' }}</vx-icon>
        {{ t(planned() ? 'edit-budget' : 'plan-budget') }}
      </button>
    </div>
  `,
})
export class BudgetSummary {
  readonly budget = input.required<BudgetDto>();

  readonly edit = output<void>();

  protected readonly planned = computed(
    () => typeof this.budget().budgetedSpending === 'number'
  );
  protected readonly overspent = computed(
    () => (this.budget().availableToSpend ?? 0) < 0
  );
  protected readonly absoluteAvailable = computed(() =>
    Math.abs(this.budget().availableToSpend ?? 0)
  );
  protected readonly overAllocated = computed(
    () => (this.budget().availableToAllocate ?? 0) < 0
  );
  protected readonly absoluteToAllocate = computed(() =>
    Math.abs(this.budget().availableToAllocate ?? 0)
  );
  protected readonly spendingPercentage = computed(() =>
    percentage(this.budget().actualSpending, this.budget().budgetedSpending)
  );
  protected readonly incomePercentage = computed(() =>
    percentage(this.budget().actualIncome, this.budget().expectedIncome)
  );

  protected readonly donutSize = DONUT_SIZE;
  protected readonly donutConfig: ChartConfig = {
    type: 'donut',
    enableBackground: false,
    padding: { top: 0, right: 0, bottom: 0, left: 0 },
  };

  /**
   * Allocations per category, or the actual spending if nothing is allocated,
   * followed by the rest of the planned spending in a muted color.
   */
  protected readonly donutData = computed<ChartData[]>(() => {
    const { categories, allocatedSpending, budgetedSpending } = this.budget();
    const data = categories.map((category, index) => ({
      x: index,
      y: allocatedSpending
        ? category.budgetedSpending
        : category.actualSpending,
      color: category.color,
    }));
    const covered = data.reduce((sum, point) => sum + Math.max(0, point.y), 0);
    const remaining = (budgetedSpending ?? 0) - covered;
    if (remaining > 0) {
      data.push({ x: data.length, y: remaining, color: REMAINING_COLOR });
    }
    return [{ data }];
  });
}
