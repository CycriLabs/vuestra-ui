import { Component, computed, inject } from '@angular/core';
import { Button } from '@eam-js/components/button';
import { CardImports } from '@eam-js/components/card';
import { Dialog } from '@eam-js/components/dialog';
import { EmptyState } from '@eam-js/components/empty-state';
import { HeadingActionsPortalComponent } from '@eam-js/components/heading';
import { Icon } from '@eam-js/components/icon';
import { NotificationBox } from '@eam-js/components/notification';
import { SkeletonComponent } from '@eam-js/components/skeleton';
import { translateObjectSignal, TranslocoDirective } from '@eam-js/core/i18n';
import { BudgetCategoryDto } from '@eam-js/finances/api';
import { BudgetCategoryRow } from '@eam-js/finances/ui';
import { truthy } from '@eam-js/utilities/rxjs';
import { TranslocoDatePipe } from '@eam-js/core/l10n';
import { CategoriesStore } from '../../categories.store';
import { CreateCategoryDialog } from '../../create-category-dialog';
import { BudgetStore } from './budget-store';
import { BudgetSummary } from './budget-summary';
import { BudgetTimeNavigator } from './budget-time-navigator';
import {
  EditBudgetCategoryDialog,
  EditBudgetCategoryDialogData,
} from './edit-budget-category-dialog';
import { EditBudgetDialog, EditBudgetDialogData } from './edit-budget-dialog';

@Component({
  selector: 'budgets-dashboard',
  imports: [
    TranslocoDatePipe,
    Button,
    CardImports,
    EmptyState,
    Icon,
    HeadingActionsPortalComponent,
    NotificationBox,
    SkeletonComponent,
    TranslocoDirective,
    BudgetCategoryRow,
    BudgetSummary,
    BudgetTimeNavigator,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances.sec-budgets'">
      <eamx-heading-actions-portal id="finances-shell-actions__portal">
        <budget-time-navigator
          [date]="budgetDate()"
          [hasNext]="!!budget()?.nextMonth"
          [hasPrevious]="!!budget()?.previousMonth"
          [nextLabel]="t('next-month')"
          [previousLabel]="t('previous-month')"
          [todayLabel]="t('today')"
          (dateChanged)="onDateChanged($event)"
        />
      </eamx-heading-actions-portal>

      @if (error()) {
        <eamx-notification-box class="mb-4" type="error">
          {{ error() }}
        </eamx-notification-box>
      }

      <div class="grid items-start gap-4 lg:grid-cols-[20rem_1fr]">
        <eamx-card>
          <eamx-card-header>
            <eamx-card-title>{{ t('overview') }}</eamx-card-title>
            <eamx-card-subtitle>
              {{
                budgetDate() | translocoDate: { month: 'long', year: 'numeric' }
              }}
            </eamx-card-subtitle>
          </eamx-card-header>
          <eamx-card-content>
            @if (budget(); as budget) {
              <budget-summary [budget]="budget" (edit)="onEditBudget()" />
            } @else if (loading()) {
              <div class="flex flex-col items-center gap-4">
                <eamx-skeleton size="12rem" type="circle" />
                <eamx-skeleton height="2rem" width="100%" />
                <eamx-skeleton height="2rem" width="100%" />
              </div>
            }
          </eamx-card-content>
        </eamx-card>

        <eamx-card>
          <eamx-card-header>
            <eamx-card-title>{{ t('categories') }}</eamx-card-title>
            <eamx-card-subtitle>
              {{ t('categories-subtitle') }}
            </eamx-card-subtitle>
          </eamx-card-header>
          <eamx-card-content>
            @if (budget(); as budget) {
              @if (budget.categories.length) {
                <div class="divide-y">
                  @for (
                    category of budget.categories;
                    track category.categoryId
                  ) {
                    <budget-category-row
                      [category]="category"
                      [currency]="budget.currency"
                      [icon]="icons()[category.categoryId] || 'category'"
                      (edit)="onEditCategory($event)"
                    />
                  }
                </div>
              } @else {
                <eamx-empty-state
                  [text]="t('no-categories-text')"
                  [title]="t('no-categories-title')"
                >
                  <div class="flex gap-2" slot="actions">
                    <button
                      eamx-button
                      variant="secondary"
                      (click)="onInitializeDefaultCategories()"
                    >
                      {{ t('use-default-categories') }}
                    </button>
                    <button eamx-button (click)="onAddCategory()">
                      <eamx-icon>add</eamx-icon>
                      {{ t('new-category') }}
                    </button>
                  </div>
                </eamx-empty-state>
              }
            } @else if (loading()) {
              <div class="flex flex-col gap-4">
                @for (row of [1, 2, 3, 4]; track row) {
                  <eamx-skeleton height="3rem" width="100%" />
                }
              </div>
            }
          </eamx-card-content>
        </eamx-card>
      </div>
    </ng-container>
  `,
  providers: [BudgetStore, CategoriesStore],
})
export class BudgetsDashboard {
  private readonly dialogService = inject(Dialog);

  private readonly budgetStore = inject(BudgetStore);
  private readonly categoriesStore = inject(CategoriesStore);
  private readonly categoryTranslations = translateObjectSignal('category');

  protected readonly budgetDate = this.budgetStore.budgetDate;
  protected readonly budget = this.budgetStore.budget;
  protected readonly loading = this.budgetStore.loading;
  protected readonly error = this.budgetStore.error;

  /** Icons of the categories by their id, the budget only knows the colors. */
  protected readonly icons = computed(() =>
    Object.fromEntries(
      this.categoriesStore.entities().map(entity => [entity.id, entity.icon])
    )
  );

  onDateChanged(date: Date) {
    this.budgetStore.updateDate(date);
  }

  onEditBudget() {
    const budget = this.budget();
    if (!budget) {
      return;
    }

    this.dialogService
      .open<boolean, EditBudgetDialogData>(EditBudgetDialog, {
        data: { budget, suggestions: this.budgetStore.suggestions() },
        width: '560px',
      })
      .closed.pipe(truthy())
      .subscribe(() => this.budgetStore.reload());
  }

  onEditCategory(category: BudgetCategoryDto) {
    const budget = this.budget();
    if (!budget) {
      return;
    }

    const suggestion =
      this.budgetStore
        .suggestions()
        ?.categories.find(entry => entry.categoryId === category.categoryId) ??
      null;
    this.dialogService
      .open<boolean, EditBudgetCategoryDialogData>(EditBudgetCategoryDialog, {
        data: {
          budget,
          category,
          label: this.categoryTranslations()[category.name] || category.name,
          suggestion,
        },
        width: '560px',
      })
      .closed.pipe(truthy())
      .subscribe(() => this.budgetStore.reload());
  }

  onInitializeDefaultCategories() {
    this.categoriesStore.defaultCategoryMutation.mutate(undefined, {
      onSuccess: () => this.budgetStore.reload(),
    });
  }

  onAddCategory() {
    this.dialogService
      .open<boolean>(CreateCategoryDialog)
      .closed.pipe(truthy())
      .subscribe(() => {
        this.categoriesStore.reload();
        this.budgetStore.reload();
      });
  }
}
