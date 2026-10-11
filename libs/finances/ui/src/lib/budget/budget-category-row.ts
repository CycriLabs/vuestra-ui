import { Component, computed, input, output, signal } from '@angular/core';
import { Button } from '@eam-js/components/button';
import { Icon } from '@eam-js/components/icon';
import { Progress } from '@eam-js/components/progress';
import { translateObjectSignal, TranslocoDirective } from '@eam-js/core/i18n';
import { BudgetCategoryDto } from '@eam-js/finances/api';
import { TranslocoCurrencyPipe } from '@eam-js/core/l10n';

/**
 * Single category of a budget: actual versus budgeted spending, what is left
 * and, on demand, the spending per subcategory.
 */
@Component({
  selector: 'budget-category-row',
  imports: [TranslocoCurrencyPipe, Button, Icon, Progress, TranslocoDirective],
  template: `
    <ng-container *transloco="let t; prefix: 'finances.sec-budgets'">
      <div class="flex items-center gap-3 py-3">
        <span
          class="flex size-9 shrink-0 items-center justify-center rounded-md text-white"
          [style.background-color]="category().color"
        >
          <eamx-icon>{{ icon() }}</eamx-icon>
        </span>

        <div class="flex min-w-0 grow flex-col gap-1.5">
          <div class="flex items-baseline justify-between gap-2">
            <span class="eamx-text-sm truncate font-medium">{{ label() }}</span>
            <span class="eamx-text-sm shrink-0 tabular-nums">
              {{
                category().actualSpending
                  | translocoCurrency: 'symbol' : {} : currency()
              }}
              @if (budgeted()) {
                <span class="text-on-muted">
                  /
                  {{
                    category().budgetedSpending
                      | translocoCurrency: 'symbol' : {} : currency()
                  }}
                </span>
              }
            </span>
          </div>
          <eamx-progress
            size="s"
            [percentage]="percentage()"
            [type]="overspent() ? 'error' : 'primary'"
          />
          <div class="eamx-text-muted-xs flex justify-between gap-2">
            @if (subcategories().length) {
              <button
                class="hover:text-foreground flex items-center gap-0.5"
                type="button"
                [attr.aria-expanded]="expanded()"
                (click)="expanded.set(!expanded())"
              >
                <eamx-icon class="text-base!">
                  {{ expanded() ? 'expand_less' : 'expand_more' }}
                </eamx-icon>
                {{ t('subcategories', { count: subcategories().length }) }}
              </button>
            } @else {
              <span></span>
            }
            @if (budgeted()) {
              <span [class.text-error]="overspent()">
                {{
                  t(overspent() ? 'overspent' : 'left', {
                    amount:
                      absoluteAvailable()
                      | translocoCurrency: 'symbol' : {} : currency(),
                  })
                }}
              </span>
            } @else {
              <span>{{ t('not-budgeted') }}</span>
            }
          </div>
        </div>

        <button
          eamx-button
          size="icon-s"
          variant="none"
          [attr.aria-label]="t('edit-category', { name: label() })"
          (click)="edit.emit(category())"
        >
          <eamx-icon>edit</eamx-icon>
        </button>
      </div>

      @if (expanded()) {
        <ul class="mb-3 ml-12 flex flex-col gap-1 border-l pl-3">
          @for (subcategory of subcategories(); track subcategory.categoryId) {
            <li class="eamx-text-sm flex justify-between gap-2">
              <span class="truncate">
                {{ translations()[subcategory.name] || subcategory.name }}
              </span>
              <span class="tabular-nums">
                {{
                  subcategory.actualSpending
                    | translocoCurrency: 'symbol' : {} : currency()
                }}
              </span>
            </li>
          }
        </ul>
      }
    </ng-container>
  `,
  host: { class: 'block' },
})
export class BudgetCategoryRow {
  readonly category = input.required<BudgetCategoryDto>();
  readonly currency = input.required<string>();
  readonly icon = input('category');

  readonly edit = output<BudgetCategoryDto>();

  protected readonly expanded = signal(false);
  protected readonly translations = translateObjectSignal('category');

  protected readonly label = computed(
    () => this.translations()[this.category().name] || this.category().name
  );
  protected readonly subcategories = computed(
    () => this.category().subcategories ?? []
  );
  protected readonly budgeted = computed(
    () => this.category().budgetedSpending > 0
  );
  protected readonly overspent = computed(
    () => this.category().availableToSpend < 0
  );
  protected readonly absoluteAvailable = computed(() =>
    Math.abs(this.category().availableToSpend)
  );
  protected readonly percentage = computed(() => {
    const { actualSpending, budgetedSpending } = this.category();
    if (!budgetedSpending) {
      return actualSpending > 0 ? 100 : 0;
    }
    return Math.min(100, (actualSpending / budgetedSpending) * 100);
  });
}
