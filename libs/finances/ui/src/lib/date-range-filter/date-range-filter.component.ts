import { Component, input, output } from '@angular/core';
import { provideDateFnsAdapter } from '@angular/material-date-fns-adapter';
import {
  MatDatepickerInputEvent,
  MatDatepickerModule,
} from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { TranslocoDirective } from '@eam-js/core/i18n';

export interface DateRange {
  start: Date;
  end: Date;
}

@Component({
  selector: 'date-range-filter',
  imports: [MatDatepickerModule, MatFormFieldModule, TranslocoDirective],
  template: `
    <mat-form-field *transloco="let t; prefix: 'finances.date-range'">
      <mat-date-range-input [rangePicker]="picker">
        <input
          matStartDate
          [placeholder]="t('start')"
          [value]="start() ?? null"
          (dateChange)="onStartChange($event)"
        />
        <input
          matEndDate
          [placeholder]="t('end')"
          [value]="end() ?? null"
          (dateChange)="onEndChange($event)"
        />
      </mat-date-range-input>
      <mat-datepicker-toggle matIconSuffix [for]="picker" />
      <mat-date-range-picker #picker />
    </mat-form-field>
  `,
  providers: [provideDateFnsAdapter()],
})
export class DateRangeFilterComponent {
  readonly start = input<Date>();
  readonly end = input<Date>();

  readonly dateRangeChanged = output<DateRange>();

  private pendingStart: Date | null = null;

  protected onStartChange(event: MatDatepickerInputEvent<Date>) {
    this.pendingStart = event.value;
  }

  protected onEndChange(event: MatDatepickerInputEvent<Date>) {
    const start = this.pendingStart ?? this.start();
    const end = event.value;
    if (!start || !end) {
      return;
    }
    if (isSameTime(start, this.start()) && isSameTime(end, this.end())) {
      return;
    }
    this.dateRangeChanged.emit({ start, end });
  }
}

function isSameTime(a: Date, b: Date | undefined): boolean {
  return a.getTime() === b?.getTime();
}
