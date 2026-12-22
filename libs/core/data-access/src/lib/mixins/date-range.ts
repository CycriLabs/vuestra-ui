import { computed } from '@angular/core';
import { endOfQuarter, format, startOfQuarter } from '@vuestra/core/time';
import { isValid, parseISO, startOfDay } from 'date-fns';
import { linkedQueryParam } from 'ngxtension/linked-query-param';
import { Constructor } from './base';

/** Reads a local day (`yyyy-MM-dd`); `null` if it is missing or invalid. */
function parseDay(value: string | null): Date | null {
  const day = value ? parseISO(value) : null;
  return day && isValid(day) ? day : null;
}

/** Formats a local day, so that a link shows the same day in every time zone. */
function formatDay(day: Date): string {
  return format(day, 'yyyy-MM-dd');
}

/** The last day of the quarter; like a parsed day, it has no time. */
function lastDayOfQuarter(): Date {
  return startOfDay(endOfQuarter(new Date()));
}

// Mixin function that adds date range behavior
export function DateRange<TBase extends Constructor>(Base: TBase) {
  return class extends Base {
    readonly startDate = linkedQueryParam<Date>('startDate', {
      parse: x => parseDay(x) ?? startOfQuarter(new Date()),
      stringify: formatDay,
    });
    readonly endDate = linkedQueryParam<Date>('endDate', {
      parse: x => parseDay(x) ?? lastDayOfQuarter(),
      stringify: formatDay,
    });
    // the URL returns new dates for the same days
    readonly range = computed(
      () => ({
        start: this.startDate() || startOfQuarter(new Date()),
        end: this.endDate() || lastDayOfQuarter(),
      }),
      {
        equal: (a, b) =>
          a.start.getTime() === b.start.getTime() &&
          a.end.getTime() === b.end.getTime(),
      }
    );

    setStartDate(date: Date | null): void {
      this.startDate.set(date);
      // If start date is after end date, clear end date
      if (date && this.endDate() && date > this.endDate()) {
        this.endDate.set(null);
      }
      this.onDateRangeChange?.();
    }

    setEndDate(date: Date | null): void {
      this.endDate.set(date);
      // If end date is before start date, clear start date
      if (date && this.startDate() && date < this.startDate()) {
        this.startDate.set(null);
      }
      this.onDateRangeChange?.();
    }

    setDateRange(startDate: Date | null, endDate: Date | null): void {
      // Validate the range
      if (startDate && endDate && startDate > endDate) {
        throw new Error('Start date cannot be after end date');
      }
      this.startDate.set(startDate);
      this.endDate.set(endDate);
      this.onDateRangeChange?.();
    }

    clearDateRange(): void {
      this.startDate.set(null);
      this.endDate.set(null);
      this.onDateRangeChange?.();
    }

    hasDateRange(): boolean {
      return this.startDate() !== null || this.endDate() !== null;
    }

    // Hook for subclasses to override
    onDateRangeChange?(): void;
  };
}
