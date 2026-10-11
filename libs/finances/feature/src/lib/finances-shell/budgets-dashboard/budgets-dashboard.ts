import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { ChartComponent, ChartConfig, ChartData } from '@eam-js/charts';
import { Button } from '@eam-js/components/button';
import { CardImports } from '@eam-js/components/card';
import { Dialog } from '@eam-js/components/dialog';
import { EmptyState } from '@eam-js/components/empty-state';
import { HeadingActionsPortalComponent } from '@eam-js/components/heading';
import { Icon } from '@eam-js/components/icon';
import { ResizeObserverDirective } from '@eam-js/components/resize-observer';
import { Stat, Stats } from '@eam-js/components/stat';
import { truthy } from '@eam-js/utilities/rxjs';
import { CategoriesStore } from '../../categories.store';
import { CreateCategoryDialog } from '../../create-category-dialog';
import { BudgetStore } from './budget-store';
import { BudgetTimeNavigator } from './budget-time-navigator';

@Component({
  selector: 'budgets-dashboard',
  imports: [
    DatePipe,
    Button,
    CardImports,
    ChartComponent,
    EmptyState,
    Icon,
    HeadingActionsPortalComponent,
    ResizeObserverDirective,
    Stats,
    Stat,
    BudgetTimeNavigator,
  ],
  template: `
    <vx-heading-actions-portal id="finances-shell-actions__portal">
      <budget-time-navigator
        [date]="budgetDate()"
        (dateChanged)="onDateChanged($event)"
      />
    </vx-heading-actions-portal>

    <div class="flex gap-2">
      <div class="flex flex-col gap-2" [style.width.px]="300">
        <vx-card>
          <vx-card-content class="flex flex-col">
            <eamc-chart
              vxResizeObserver
              [config]="chartConfig()"
              [data]="chartData()"
              [height]="chartWidth()"
              [width]="chartWidth()"
              (widthChanged)="chartWidth.set($event)"
            />
            <button vx-button (click)="onAddCategory()">
              <vx-icon>add</vx-icon>
              New Budget
            </button>
          </vx-card-content>
        </vx-card>

        <vx-stats direction="vertical">
          <vx-stat title="Income" value="0.00 €" />
          <vx-stat title="Expense" value="0.00 €" />
        </vx-stats>
      </div>

      <div class="grow">
        <vx-card>
          <vx-card-header>
            <vx-card-title>Categories</vx-card-title>
            <vx-card-subtitle>
              Budget for {{ budgetDate() | date: 'MMMM yyyy' }}
            </vx-card-subtitle>
          </vx-card-header>
          <vx-card-content>
            <vx-empty-state
              text="You have not created or assigned any expense categories to your transactions yet."
              title="No categories found"
            >
              <div class="flex gap-2" slot="actions">
                <button
                  variant="secondary"
                  vx-button
                  (click)="onInitializeDefaultCategories()"
                >
                  Use default categories
                </button>
                <button vx-button (click)="onAddCategory()">
                  <vx-icon>add</vx-icon>
                  New Category
                </button>
              </div>
            </vx-empty-state>
          </vx-card-content>
        </vx-card>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [BudgetStore, CategoriesStore],
})
export class BudgetsDashboard {
  private readonly dialogService = inject(Dialog);

  private readonly budgetStore = inject(BudgetStore);
  private readonly categoriesStore = inject(CategoriesStore);

  protected readonly budgetDate = this.budgetStore.budgetDate;
  protected readonly chartWidth = signal<number>(300);
  protected readonly chartConfig = signal<ChartConfig>({
    type: 'donut',
    backgroundColor: 'transparent',
  });
  protected readonly chartData = signal<ChartData[]>([{ data: [] }]);

  onDateChanged(date: Date) {
    this.budgetStore.updateDate(date);
  }

  onInitializeDefaultCategories() {
    this.categoriesStore.defaultCategoryMutation.mutate();
  }

  onAddCategory() {
    this.dialogService
      .open<boolean>(CreateCategoryDialog)
      .closed.pipe(truthy())
      .subscribe(() => this.categoriesStore.reload());
  }
}
