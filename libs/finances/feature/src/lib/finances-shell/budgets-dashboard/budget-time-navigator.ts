import { Component, input, linkedSignal, output } from '@angular/core';
import { provideDateFnsAdapter } from '@angular/material-date-fns-adapter';
import {
  MatDatepicker,
  MatDatepickerModule,
} from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Button } from '@eam-js/components/button';
import { Icon } from '@eam-js/components/icon';
import { addMonths, startOfMonth } from '@eam-js/core/time';
import { TranslocoDatePipe } from '@eam-js/core/l10n';

export const FORMATS = {
  parse: {
    dateInput: 'MM/yyyy',
  },
  display: {
    dateInput: 'MM/yyyy',
    monthYearLabel: 'MMM yyyy',
    dateA11yLabel: 'LL',
    monthYearA11yLabel: 'MMMM yyyy',
  },
};

@Component({
  selector: 'budget-time-navigator',
  imports: [
    TranslocoDatePipe,
    MatDatepickerModule,
    MatFormFieldModule,
    MatInputModule,
    Button,
    Icon,
  ],
  template: `
    <button
      eamx-button
      variant="outline"
      [attr.aria-label]="previousLabel()"
      [disabled]="!hasPrevious()"
      (click)="jumpToPreviousMonth()"
    >
      <eamx-icon>chevron_left</eamx-icon>
    </button>
    <button
      eamx-button
      variant="outline"
      [attr.aria-label]="nextLabel()"
      [disabled]="!hasNext()"
      (click)="jumpToNextMonth()"
    >
      <eamx-icon>chevron_right</eamx-icon>
    </button>

    <mat-form-field class="date-display" (click)="picker.open()">
      <input
        disabled
        matInput
        [matDatepicker]="picker"
        [max]="maxDate"
        [min]="minDate"
        [value]="currentDate()"
      />
      <mat-datepicker
        #picker
        disabled="false"
        startView="multi-year"
        (monthSelected)="setMonthAndYear($event, picker)"
      />
    </mat-form-field>
    <button eamx-button (click)="picker.open()">
      {{ currentDate() | translocoDate: { month: '2-digit', year: 'numeric' } }}
    </button>

    <button eamx-button variant="outline" (click)="jumpToToday()">
      {{ todayLabel() }}
    </button>
  `,
  styles: [
    `
      .date-display {
        visibility: hidden;
        width: 0;
        height: 0;
      }
    `,
  ],
  providers: [provideDateFnsAdapter(FORMATS)],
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

  readonly dateChanged = output<Date>();

  // budgets are available from two years back up to one year ahead
  protected readonly minDate = startOfMonth(addMonths(new Date(), -24));
  protected readonly maxDate = startOfMonth(addMonths(new Date(), 12));
  protected readonly currentDate = linkedSignal(() => this.date());

  setMonthAndYear(monthAndYear: Date, datepicker: MatDatepicker<Date>) {
    const date = new Date(this.currentDate());
    date.setFullYear(monthAndYear.getFullYear(), monthAndYear.getMonth());
    this.selectDate(date);
    datepicker.close();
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
