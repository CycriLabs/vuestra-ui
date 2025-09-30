import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CategoryDto } from '@eam-js/finances/api';
import { DateRangeFilterComponent } from '@eam-js/finances/ui';
import { TransactionCategorySelector } from '../../transaction-category-selector';
import { TransactionsStore } from './transactions.store';

@Component({
  selector: 'transactions-filter-panel',
  imports: [DateRangeFilterComponent, TransactionCategorySelector],
  template: `
    <div class="d-flex flex-column h-100">
      <transaction-category-selector
        formControlName="category"
        (selectionChanged)="onCategorySelect($event)"
      />

      <date-range-filter
        [end]="endDate()"
        [start]="startDate()"
        (dateRangeChanged)="setDateRange($event)"
      />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransactionsFilterPanel {
  private readonly store = inject(TransactionsStore);

  protected readonly startDate = this.store.startDate;
  protected readonly endDate = this.store.endDate;
  protected readonly categoryFilter = this.store.categoryFilter;

  setDateRange($event: { start: Date; end: Date }) {
    this.store.setDateRange($event.start, $event.end);
  }

  onCategorySelect($event: CategoryDto[]) {
    this.store.setCategoryFilter($event);
  }
}
