import {
  Component,
  computed,
  input,
  linkedSignal,
  output,
} from '@angular/core';
import {
  DateRangePicker,
  DateRange as PickedRange,
} from '@vuestra/components/date-picker';
import { TranslocoDirective } from '@vuestra/core/i18n';

export interface DateRange {
  start: Date;
  end: Date;
}

/**
 * A date range that reports a change when a range was picked in the calendar,
 * or typed and confirmed with Enter or by leaving the field.
 */
@Component({
  selector: 'date-range-filter',
  imports: [DateRangePicker, TranslocoDirective],
  template: `
    <vx-date-range-picker
      *transloco="let t; prefix: 'finances.date-range'"
      class="w-72"
      [endLabel]="t('end')"
      [startLabel]="t('start')"
      [value]="draft()"
      (keydown.enter)="commit()"
      (touch)="commit()"
      (valueChange)="draft.set($event)"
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

  /** The range while it is typed; it is incomplete or reversed in between. */
  protected readonly draft = linkedSignal<PickedRange | null>(() =>
    this.range()
  );

  protected commit() {
    const { start, end } = this.draft() ?? {};
    if (!start || !end || start > end) {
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
