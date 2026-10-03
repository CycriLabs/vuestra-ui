import { Component, computed, input, output, viewChild } from '@angular/core';
import { provideDateFnsAdapter } from '@angular/material-date-fns-adapter';
import {
  MatDatepicker,
  MatDatepickerInputEvent,
  MatDatepickerModule,
} from '@angular/material/datepicker';
import { DateFormatOptions } from '@eam-js/core/l10n';
import { DateTimeDisplayComponent } from '../date-time-display';

@Component({
  selector: 'eamx-interactive-datepicker',
  imports: [MatDatepickerModule, DateTimeDisplayComponent],
  template: `
    <div class="flex items-center">
      <button
        class="grow cursor-pointer text-start"
        type="button"
        (click)="openPicker()"
      >
        @if (date()) {
          <eamx-date-time [date]="date()" [options]="options()" />
        } @else {
          <span class="eamx-text-muted">{{ placeholder() }}</span>
        }
      </button>

      <div class="w-0">
        <input
          class="w-0"
          [matDatepicker]="picker"
          [value]="pickerDate()"
          (dateChange)="onDateChange($event)"
        />
        <mat-datepicker #picker />
      </div>
    </div>
  `,
  providers: [provideDateFnsAdapter()],
})
export class InteractiveDatepicker {
  readonly date = input<Date | string | number | null | undefined>();
  readonly options = input<DateFormatOptions>({ dateStyle: 'medium' });
  readonly placeholder = input<string>('Select date');

  readonly dateChange = output<Date | null>();

  protected readonly picker = viewChild.required<MatDatepicker<Date>>('picker');
  protected readonly pickerDate = computed(() => this.toDate(this.date()));

  openPicker() {
    this.picker().open();
  }

  protected onDateChange(event: MatDatepickerInputEvent<Date>) {
    this.dateChange.emit(event.value);
  }

  private toDate(
    value: Date | string | number | null | undefined
  ): Date | null {
    if (value == null) {
      return null;
    }
    if (value instanceof Date) {
      return value;
    }
    const date = new Date(value);
    return isNaN(date.getTime()) ? null : date;
  }
}
