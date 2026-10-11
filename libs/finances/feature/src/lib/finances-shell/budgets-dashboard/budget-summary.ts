import { Component, computed, input, output } from '@angular/core';
import { Button } from '@eam-js/components/button';
import { Icon } from '@eam-js/components/icon';
import { Progress } from '@eam-js/components/progress';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { BudgetDto } from '@eam-js/finances/api';
import { BudgetDonut, BudgetDonutSegment } from '@eam-js/finances/ui';
import { TranslocoCurrencyPipe } from '@eam-js/core/l10n';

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
    BudgetDonut,
  ],
  template: `
    <div
      *transloco="let t; prefix: 'finances.sec-budgets'"
      class="flex flex-col gap-5"
    >
      <budget-donut class="mx-auto w-48" [segments]="segments()">
        @if (planned()) {
          <span class="eamx-text-muted-xs">
            {{ t(overspent() ? 'over-budget' : 'available-to-spend') }}
          </span>
          <span
            class="text-xl font-semibold tabular-nums"
            [class.text-error]="overspent()"
          >
            {{
              absoluteAvailable()
                | translocoCurrency: 'symbol' : {} : budget().currency
            }}
          </span>
        } @else {
          <span class="eamx-text-muted-xs">{{ t('spent') }}</span>
          <span class="text-xl font-semibold tabular-nums">
            {{
              budget().actualSpending
                | translocoCurrency: 'symbol' : {} : budget().currency
            }}
          </span>
        }
      </budget-donut>

      <div class="flex flex-col gap-1.5">
        <div class="flex items-baseline justify-between gap-2">
          <span class="eamx-text-sm font-medium">{{ t('spending') }}</span>
          <span class="eamx-text-sm tabular-nums">
            {{
              budget().actualSpending
                | translocoCurrency: 'symbol' : {} : budget().currency
            }}
            @if (planned()) {
              <span class="text-on-muted">
                /
                {{
                  budget().budgetedSpending
                    | translocoCurrency: 'symbol' : {} : budget().currency
                }}
              </span>
            }
          </span>
        </div>
        <eamx-progress
          size="s"
          [percentage]="spendingPercentage()"
          [type]="overspent() ? 'error' : 'primary'"
        />
      </div>

      <div class="flex flex-col gap-1.5">
        <div class="flex items-baseline justify-between gap-2">
          <span class="eamx-text-sm font-medium">{{ t('income') }}</span>
          <span class="eamx-text-sm tabular-nums">
            {{
              budget().actualIncome
                | translocoCurrency: 'symbol' : {} : budget().currency
            }}
            @if (budget().expectedIncome) {
              <span class="text-on-muted">
                /
                {{
                  budget().expectedIncome
                    | translocoCurrency: 'symbol' : {} : budget().currency
                }}
              </span>
            }
          </span>
        </div>
        <eamx-progress
          size="s"
          type="success"
          [percentage]="incomePercentage()"
        />
      </div>

      @if (planned()) {
        <div
          class="eamx-text-sm flex items-center justify-between gap-2 rounded-md border px-3 py-2"
          [class.border-error]="overAllocated()"
        >
          <span>
            {{ t(overAllocated() ? 'over-allocated' : 'to-allocate') }}
          </span>
          <span
            class="font-medium tabular-nums"
            [class.text-error]="overAllocated()"
          >
            {{
              absoluteToAllocate()
                | translocoCurrency: 'symbol' : {} : budget().currency
            }}
          </span>
        </div>
      }

      <button eamx-button variant="outline" (click)="edit.emit()">
        <eamx-icon>{{ planned() ? 'edit' : 'savings' }}</eamx-icon>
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

  /** Allocations per category, or the actual spending if nothing is allocated. */
  protected readonly segments = computed<BudgetDonutSegment[]>(() => {
    const { categories, allocatedSpending } = this.budget();
    return categories.map(category => ({
      color: category.color,
      value: allocatedSpending
        ? category.budgetedSpending
        : category.actualSpending,
    }));
  });
}
