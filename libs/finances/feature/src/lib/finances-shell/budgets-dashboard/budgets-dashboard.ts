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
import { MatDialog, MatDialogModule } from '@eam-js/components/dialog';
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
    MatDialogModule,
    Button,
    ...CardImports,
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
    <eamx-heading-actions-portal id="finances-shell-actions__portal">
      <budget-time-navigator
        [date]="budgetDate()"
        (dateChanged)="onDateChanged($event)"
      />
    </eamx-heading-actions-portal>

    <div class="flex gap-2">
      <div class="flex flex-col gap-2" [style.width.px]="300">
        <eamx-card>
          <eamx-card-content class="flex flex-col">
            <eamc-chart
              eamxResizeObserver
              [config]="chartConfig()"
              [data]="chartData()"
              [height]="chartWidth()"
              [width]="chartWidth()"
              (widthChanged)="chartWidth.set($event)"
            />
            <button eamx-button (click)="onAddCategory()">
              <eamx-icon>add</eamx-icon>
              New Budget
            </button>
          </eamx-card-content>
        </eamx-card>

        <eamx-stats direction="vertical">
          <eamx-stat title="Income" value="0.00 €" />
          <eamx-stat title="Expense" value="0.00 €" />
        </eamx-stats>
      </div>

      <div class="grow">
        <eamx-card>
          <eamx-card-header>
            <eamx-card-title>Categories</eamx-card-title>
            <eamx-card-subtitle>
              Budget for {{ budgetDate() | date: 'MMMM yyyy' }}
            </eamx-card-subtitle>
          </eamx-card-header>
          <eamx-card-content>
            <eamx-empty-state
              text="You have not created or assigned any expense categories to your transactions yet."
              title="No categories found"
            >
              <div class="flex gap-2" slot="actions">
                <button
                  eamx-button
                  variant="secondary"
                  (click)="onInitializeDefaultCategories()"
                >
                  Use default categories
                </button>
                <button eamx-button (click)="onAddCategory()">
                  <eamx-icon>add</eamx-icon>
                  New Category
                </button>
              </div>
            </eamx-empty-state>
          </eamx-card-content>
        </eamx-card>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [BudgetStore, CategoriesStore],
})
export class BudgetsDashboard {
  private readonly dialogService = inject(MatDialog);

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
      .open<CreateCategoryDialog, void, boolean>(CreateCategoryDialog)
      .afterClosed()
      .pipe(truthy())
      .subscribe(() => this.categoriesStore.reload());
  }
}
