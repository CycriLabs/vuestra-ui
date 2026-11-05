import { Component, computed, input } from '@angular/core';
import { Progress } from '@vuestra/components/progress';
import { translateObjectSignal, TranslocoDirective } from '@vuestra/core/i18n';
import { TranslocoCurrencyPipe } from '@vuestra/core/l10n';
import { BudgetDto } from '@vuestra/finances/api';

const TOP_CATEGORIES = 4;

interface CategoryProgress {
  id: string;
  name: string;
  color: string;
  actual: number;
  budgeted: number;
  percentage: number;
  overspent: boolean;
}

function percentage(actual: number, planned: number | undefined): number {
  if (!planned) {
    return actual > 0 ? 100 : 0;
  }
  return Math.min(100, (actual / planned) * 100);
}

/**
 * Budget progress of a month: the total spending compared to the plan and
 * the categories with the most spending.
 */
@Component({
  selector: 'dashboard-budget',
  imports: [TranslocoCurrencyPipe, Progress, TranslocoDirective],
  template: `
    <div
      *transloco="let t; prefix: 'finances.sec-budgets'"
      class="flex flex-col gap-4"
    >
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
        @if (planned()) {
          <span
            class="text-right text-xs"
            [class.text-destructive]="overspent()"
            [class.text-muted-foreground]="!overspent()"
          >
            {{
              t(overspent() ? 'overspent' : 'left', {
                amount:
                  absoluteAvailable()
                  | translocoCurrency: 'symbol' : {} : budget().currency,
              })
            }}
          </span>
        }
      </div>

      @if (categories().length) {
        <ul class="flex flex-col gap-3">
          @for (category of categories(); track category.id) {
            <li class="flex flex-col gap-1">
              <div class="flex items-center gap-2 text-sm">
                <span
                  aria-hidden="true"
                  class="size-2.5 shrink-0 rounded-full"
                  [style.background-color]="category.color"
                ></span>
                <span class="grow truncate">{{ category.name }}</span>
                <span class="shrink-0 tabular-nums">
                  {{
                    category.actual
                      | translocoCurrency: 'symbol' : {} : budget().currency
                  }}
                  @if (category.budgeted) {
                    <span class="text-muted-foreground">
                      /
                      {{
                        category.budgeted
                          | translocoCurrency: 'symbol' : {} : budget().currency
                      }}
                    </span>
                  }
                </span>
              </div>
              <vx-progress
                size="s"
                [percentage]="category.percentage"
                [type]="category.overspent ? 'error' : 'primary'"
              />
            </li>
          }
        </ul>
      }
    </div>
  `,
})
export class DashboardBudget {
  readonly budget = input.required<BudgetDto>();

  private readonly translations = translateObjectSignal('category');

  protected readonly planned = computed(
    () => typeof this.budget().budgetedSpending === 'number'
  );
  protected readonly overspent = computed(
    () => (this.budget().availableToSpend ?? 0) < 0
  );
  protected readonly absoluteAvailable = computed(() =>
    Math.abs(this.budget().availableToSpend ?? 0)
  );
  protected readonly spendingPercentage = computed(() =>
    percentage(this.budget().actualSpending, this.budget().budgetedSpending)
  );

  /** The categories with the most spending. */
  protected readonly categories = computed<CategoryProgress[]>(() =>
    this.budget()
      .categories.filter(category => category.actualSpending > 0)
      .sort((a, b) => b.actualSpending - a.actualSpending)
      .slice(0, TOP_CATEGORIES)
      .map(category => ({
        id: category.categoryId,
        name: this.translations()[category.name] || category.name,
        color: category.color,
        actual: category.actualSpending,
        budgeted: category.budgetedSpending,
        percentage: percentage(
          category.actualSpending,
          category.budgetedSpending
        ),
        overspent: category.availableToSpend < 0,
      }))
  );
}
