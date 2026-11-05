import { Component, computed, input, output } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { DatePicker } from '@vuestra/components/date-picker';
import { Icon } from '@vuestra/components/icon';
import { TranslocoDirective } from '@vuestra/core/i18n';

/**
 * Switches between years: previous and next year, a year picker, and back to
 * the current year. Years outside of `min` and `max` cannot be selected.
 */
@Component({
  selector: 'year-navigator',
  imports: [Button, DatePicker, Icon, TranslocoDirective],
  template: `
    <ng-container *transloco="let t; prefix: 'finances.year-navigator'">
      <button
        data-test="previous"
        variant="outline"
        vx-button
        [attr.aria-label]="t('previous')"
        [disabled]="!hasPrevious()"
        (click)="select(year() - 1)"
      >
        <vx-icon>chevron_left</vx-icon>
      </button>
      <vx-date-picker
        class="w-28"
        data-test="year"
        mode="year"
        [ariaLabel]="t('year')"
        [max]="maxDate()"
        [min]="minDate()"
        [value]="date()"
        (valueChange)="pick($event)"
      />
      <button
        data-test="next"
        variant="outline"
        vx-button
        [attr.aria-label]="t('next')"
        [disabled]="!hasNext()"
        (click)="select(year() + 1)"
      >
        <vx-icon>chevron_right</vx-icon>
      </button>
      <button
        data-test="current"
        variant="outline"
        vx-button
        [disabled]="!canSelectCurrentYear()"
        (click)="select(currentYear)"
      >
        {{ t('current-year') }}
      </button>
    </ng-container>
  `,
  host: {
    class: 'flex items-center gap-2',
  },
})
export class YearNavigator {
  readonly year = input.required<number>();
  /** First selectable year; unlimited if not set. */
  readonly min = input<number | null>(null);
  /** Last selectable year; unlimited if not set. */
  readonly max = input<number | null>(null);

  readonly yearChange = output<number>();

  protected readonly currentYear = new Date().getFullYear();

  protected readonly date = computed(() => new Date(this.year(), 0, 1));
  protected readonly minDate = computed(() => toDate(this.min()));
  protected readonly maxDate = computed(() => toDate(this.max()));

  protected readonly hasPrevious = computed(() =>
    this.isSelectable(this.year() - 1)
  );
  protected readonly hasNext = computed(() =>
    this.isSelectable(this.year() + 1)
  );
  protected readonly canSelectCurrentYear = computed(
    () =>
      this.year() !== this.currentYear && this.isSelectable(this.currentYear)
  );

  protected pick(date: Date | null) {
    if (date && date.getFullYear() !== this.year()) {
      this.select(date.getFullYear());
    }
  }

  protected select(year: number) {
    if (this.isSelectable(year)) {
      this.yearChange.emit(year);
    }
  }

  private isSelectable(year: number): boolean {
    const min = this.min();
    const max = this.max();
    return (min === null || year >= min) && (max === null || year <= max);
  }
}

function toDate(year: number | null): Date | null {
  return year === null ? null : new Date(year, 0, 1);
}
