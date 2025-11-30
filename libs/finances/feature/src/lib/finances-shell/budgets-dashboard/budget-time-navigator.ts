import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
} from '@angular/core';
import { outputFromObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { provideDateFnsAdapter } from '@angular/material-date-fns-adapter';
import {
  MatDatepicker,
  MatDatepickerModule,
} from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Button } from '@eam-js/components/button';
import { Icon } from '@eam-js/components/icon';
import { isBefore, startOfMonth } from '@eam-js/core/time';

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
    ReactiveFormsModule,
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
        matInput
        [formControl]="currentDateCtrl"
        [matDatepicker]="picker"
        [max]="maxDate"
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
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideDateFnsAdapter(FORMATS)],
  host: {
    class: 'flex items-end gap-2',
  },
})
export class BudgetTimeNavigator {
  readonly date = input.required<Date>();

  protected readonly maxDate = startOfMonth(new Date());
  protected readonly currentDateCtrl = new FormControl(
    { value: new Date(), disabled: true },
    { nonNullable: true }
  );
  protected readonly currentDate = toSignal(this.currentDateCtrl.valueChanges, {
    initialValue: new Date(),
  });
  protected readonly isMaxDate = computed<boolean>(
    () => !isBefore(this.currentDate(), this.maxDate)
  );

  readonly dateChanged = outputFromObservable(
    this.currentDateCtrl.valueChanges
  );

  constructor() {
    effect(() => {
      this.currentDateCtrl.setValue(this.date());
    });
  }

  setMonthAndYear(monthAndYear: Date, datepicker: MatDatepicker<Date>) {
    const ctrlValue = this.currentDateCtrl.value ?? new Date();
    ctrlValue.setMonth(monthAndYear.getMonth());
    ctrlValue.setFullYear(monthAndYear.getFullYear());
    this.currentDateCtrl.setValue(ctrlValue);
    datepicker.close();
  }

  jumpToPreviousMonth() {
    const currentDate = this.currentDateCtrl.value ?? new Date();
    const previousMonth = new Date(currentDate);
    previousMonth.setMonth(previousMonth.getMonth() - 1);
    this.currentDateCtrl.setValue(previousMonth);
  }

  jumpToNextMonth() {
    const currentDate = this.currentDateCtrl.value ?? new Date();
    const nextMonth = new Date(currentDate);
    nextMonth.setMonth(nextMonth.getMonth() + 1);
    this.currentDateCtrl.setValue(nextMonth);
  }

  jumpToToday() {
    const today = new Date();
    this.currentDateCtrl.setValue(today);
  }
}
