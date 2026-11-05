import { Component, input, linkedSignal, output } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { DatePicker } from '@vuestra/components/date-picker';
import { Icon } from '@vuestra/components/icon';
import { addMonths, startOfMonth } from '@vuestra/core/time';

@Component({
  selector: 'budget-time-navigator',
  imports: [Button, DatePicker, Icon],
  template: `
    <button
      variant="outline"
      vx-button
      [attr.aria-label]="previousLabel()"
      [disabled]="!hasPrevious()"
      (click)="jumpToPreviousMonth()"
    >
      <vx-icon>chevron_left</vx-icon>
    </button>
    <button
      variant="outline"
      vx-button
      [attr.aria-label]="nextLabel()"
      [disabled]="!hasNext()"
      (click)="jumpToNextMonth()"
    >
      <vx-icon>chevron_right</vx-icon>
    </button>

    <vx-date-picker
      class="w-36"
      mode="month"
      [ariaLabel]="monthLabel()"
      [max]="maxDate"
      [min]="minDate"
      [value]="currentDate()"
      (valueChange)="setMonthAndYear($event)"
    />

    <button variant="outline" vx-button (click)="jumpToToday()">
      {{ todayLabel() }}
    </button>
  `,
  host: {
    class: 'flex items-end gap-2',
  },
})
export class BudgetTimeNavigator {
  readonly date = input.required<Date>();
  readonly hasPrevious = input(true);
  readonly hasNext = input(true);
  readonly previousLabel = input('Previous month');
  readonly nextLabel = input('Next month');
  readonly todayLabel = input('Today');
  readonly monthLabel = input('Month');

  readonly dateChanged = output<Date>();

  // budgets are available from two years back up to one year ahead
  protected readonly minDate = startOfMonth(addMonths(new Date(), -24));
  protected readonly maxDate = startOfMonth(addMonths(new Date(), 12));
  protected readonly currentDate = linkedSignal(() => this.date());

  setMonthAndYear(monthAndYear: Date | null) {
    if (!monthAndYear) {
      return;
    }
    const date = new Date(this.currentDate());
    date.setFullYear(monthAndYear.getFullYear(), monthAndYear.getMonth());
    this.selectDate(date);
  }

  jumpToPreviousMonth() {
    this.selectDate(addMonths(this.currentDate(), -1));
  }

  jumpToNextMonth() {
    this.selectDate(addMonths(this.currentDate(), 1));
  }

  jumpToToday() {
    this.selectDate(new Date());
  }

  private selectDate(date: Date) {
    this.currentDate.set(date);
    this.dateChanged.emit(date);
  }
}
