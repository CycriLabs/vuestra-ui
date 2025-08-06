import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { ChartComponent, ChartConfig, ChartData } from '@eam-js/charts';
import { EmptyState } from '@eam-js/components/empty-state';
import { HeadingActionsPortalComponent } from '@eam-js/components/heading';
import { ResizeObserverDirective } from '@eam-js/components/resize-observer';
import { Stat, Stats } from '@eam-js/components/stat';
import { truthy } from '@eam-js/utilities/rxjs';
import { CategoriesStore } from '../categories-management/categories.store';
import { CreateCategoryDialogComponent } from '../create-category-dialog/create-category-dialog.component';
import { BudgetStore } from './budget-store';
import { BudgetTimeNavigator } from './budget-time-navigator';

@Component({
  imports: [
    DatePipe,
    ChartComponent,
    MatButton,
    MatCardModule,
    MatDialogModule,
    MatIcon,
    HeadingActionsPortalComponent,
    EmptyState,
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

    <div class="d-flex gap-2">
      <div class="d-flex flex-column gap-2" style="width: 300px;">
        <mat-card appearance="outlined">
          <mat-card-content class="d-flex flex-column">
            <eamc-chart
              eamxResizeObserver
              [data]="chartData()"
              [config]="chartConfig()"
              [width]="chartWidth()"
              [height]="chartWidth()"
              (widthChanged)="chartWidth.set($event)"
            />
            <button mat-button (click)="onAddCategory()">
              <mat-icon>add</mat-icon>
              New Budget
            </button>
          </mat-card-content>
        </mat-card>

        <eamx-stats direction="vertical">
          <eamx-stat title="Income" value="0.00 €" />
          <eamx-stat title="Expense" value="0.00 €" />
        </eamx-stats>
      </div>

      <div class="flex-grow-1">
        <mat-card appearance="outlined">
          <mat-card-header>
            <mat-card-title>Categories</mat-card-title>
            <mat-card-subtitle>
              Budget for {{ budgetDate() | date: 'MMMM yyyy' }}
            </mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <eamx-empty-state
              title="No categories found"
              text="You have not created or assigned any expense categories to your transactions yet."
            >
              <div class="d-flex gap-2" slot="actions">
                <button mat-button (click)="onInitializeDefaultCategories()">
                  Use default categories
                </button>
                <button mat-stroked-button (click)="onAddCategory()">
                  <mat-icon>add</mat-icon>
                  New Category
                </button>
              </div>
            </eamx-empty-state>
          </mat-card-content>
        </mat-card>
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
      .open<CreateCategoryDialogComponent>(CreateCategoryDialogComponent, {
        width: '500px',
        disableClose: true,
      })
      .afterClosed()
      .pipe(truthy())
      .subscribe(() => this.categoriesStore.reload());
  }
}
