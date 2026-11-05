import { Component, inject } from '@angular/core';
import { CategoryDto } from '@vuestra/finances/api';
import { DateRange, DateRangeFilterComponent } from '@vuestra/finances/ui';
import { TransactionCategorySelector } from '../../transaction-category-selector';
import { TransactionsStore } from './transactions.store';

@Component({
  selector: 'transactions-filter-panel',
  imports: [DateRangeFilterComponent, TransactionCategorySelector],
  template: `
    <div class="flex h-full flex-col">
      <transaction-category-selector
        (selectionChanged)="onCategorySelect($event)"
      />

      <date-range-filter
        [end]="endDate()"
        [start]="startDate()"
        (dateRangeChanged)="setDateRange($event)"
      />
    </div>
  `,
})
export class TransactionsFilterPanel {
  private readonly store = inject(TransactionsStore);

  protected readonly startDate = this.store.startDate;
  protected readonly endDate = this.store.endDate;

  setDateRange($event: DateRange) {
    this.store.setDateRange($event.start, $event.end);
  }

  onCategorySelect($event: CategoryDto[]) {
    this.store.setCategoryFilter($event);
  }
}
