import { Component, computed, input, output } from '@angular/core';
import {
  DateRangePicker,
  DateRange as PickedRange,
} from '@vuestra/components/date-picker';
import { TranslocoDirective } from '@vuestra/core/i18n';

export interface DateRange {
  start: Date;
  end: Date;
}

@Component({
  selector: 'date-range-filter',
  imports: [DateRangePicker, TranslocoDirective],
  template: `
    <vx-date-range-picker
      *transloco="let t; prefix: 'finances.date-range'"
      class="w-72"
      [endLabel]="t('end')"
      [startLabel]="t('start')"
      [value]="range()"
      (valueChange)="onRangeChange($event)"
    />
  `,
})
export class DateRangeFilterComponent {
  readonly start = input<Date>();
  readonly end = input<Date>();

  readonly dateRangeChanged = output<DateRange>();

  protected readonly range = computed<PickedRange>(() => ({
    start: this.start() ?? null,
    end: this.end() ?? null,
  }));

  protected onRangeChange(range: PickedRange | null) {
    const start = range?.start;
    const end = range?.end;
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
