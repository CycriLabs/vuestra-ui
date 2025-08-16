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
import { MatButton, MatIconButton } from '@angular/material/button';
import {
  MatDatepicker,
  MatDatepickerModule,
} from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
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
  imports: [
    DatePipe,
    MatIconButton,
    MatButton,
    ReactiveFormsModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatIcon,
    MatInputModule,
  ],
  selector: 'budget-time-navigator',
  template: `
    <button mat-icon-button (click)="jumpToPreviousMonth()">
      <mat-icon>chevron_left</mat-icon>
    </button>
    <button
      mat-icon-button
      [disabled]="isMaxDate()"
      (click)="jumpToNextMonth()"
    >
      <mat-icon>chevron_right</mat-icon>
    </button>

    <mat-form-field class="date-display" (click)="picker.open()">
      <input
        matInput
        [matDatepicker]="picker"
        [max]="maxDate"
        [formControl]="currentDateCtrl"
      />
      <mat-datepicker
        #picker
        startView="multi-year"
        disabled="false"
        (monthSelected)="setMonthAndYear($event, picker)"
      />
    </mat-form-field>
    <button mat-button (click)="picker.open()">
      {{ currentDate() | date: 'MM/yyyy' }}
    </button>

    <button mat-stroked-button (click)="jumpToToday()">Today</button>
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
    class: 'd-flex align-items-end gap-2',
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
