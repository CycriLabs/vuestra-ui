import { DatePipe } from '@angular/common';
import {
  Component,
  computed,
  input,
  linkedSignal,
  output,
} from '@angular/core';
import { provideDateFnsAdapter } from '@angular/material-date-fns-adapter';
import {
  MatDatepicker,
  MatDatepickerModule,
} from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Button } from '@eam-js/components/button';
import { Icon } from '@eam-js/components/icon';
import { addMonths, isBefore, startOfMonth } from '@eam-js/core/time';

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
    DatePipe,
    MatDatepickerModule,
    MatFormFieldModule,
    MatInputModule,
    Button,
    Icon,
  ],
  template: `
    <button eamx-button variant="outline" (click)="jumpToPreviousMonth()">
      <eamx-icon>chevron_left</eamx-icon>
    </button>
    <button
      eamx-button
      variant="outline"
      [disabled]="isMaxDate()"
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
      {{ currentDate() | date: 'MM/yyyy' }}
    </button>

    <button eamx-button variant="outline" (click)="jumpToToday()">Today</button>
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

  readonly dateChanged = output<Date>();

  protected readonly maxDate = startOfMonth(new Date());
  protected readonly currentDate = linkedSignal(() => this.date());
  protected readonly isMaxDate = computed<boolean>(
    () => !isBefore(this.currentDate(), this.maxDate)
  );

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
