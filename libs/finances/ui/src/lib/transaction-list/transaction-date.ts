import { Component, computed, input } from '@angular/core';
import { DateTimeDisplayComponent } from '@vuestra/components/date-time-display';
import { DateFormatOptions } from '@vuestra/core/l10n';
import { TransactionDto } from '@vuestra/finances/api';
import { parseISO } from 'date-fns';

/**
 * The day of a transaction, with the time if it is known. Both are shown as
 * booked, in every time zone.
 */
@Component({
  selector: 'transaction-date',
  imports: [DateTimeDisplayComponent],
  template: `<vx-date-time [date]="value()" [options]="options()" />`,
  host: { class: 'block' },
})
export class TransactionDate {
  readonly transaction =
    input.required<Pick<TransactionDto, 'date' | 'time'>>();

  protected readonly value = computed(() => {
    const { date, time } = this.transaction();
    return parseISO(time ? `${date}T${time}` : date);
  });
  protected readonly options = computed<DateFormatOptions>(() =>
    this.transaction().time
      ? { dateStyle: 'medium', timeStyle: 'short' }
      : { dateStyle: 'medium' }
  );
}
