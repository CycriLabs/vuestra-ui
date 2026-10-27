import { startOfMonth } from '../calendar/utils';

/** The views of the calendar of the date picker, from fine to coarse. */
export type CalendarView = 'day' | 'month' | 'year';

/** A range of days; `end` is `null` while only the start is picked. */
export interface DateRange {
  start: Date | null;
  end: Date | null;
}

/** Days that cannot be picked; return `false` to disable the day. */
export type DateFilter = (date: Date) => boolean;

/** Number of years shown at once in the year view. */
export const YEARS_PER_PAGE = 24;

/** Number of columns of the month and year views. */
export const PERIOD_COLUMNS = 4;

/** The local day of the date at midnight. */
export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/** 1 January of the year of the date at midnight local time. */
export function startOfYear(date: Date): Date {
  return new Date(date.getFullYear(), 0, 1);
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

/**
 * Moves the day by whole months and keeps the day of the month, or the last
 * day of the target month when it is shorter (31 January + 1 → 28 February).
 */
export function addMonths(date: Date, months: number): Date {
  const target = new Date(date.getFullYear(), date.getMonth() + months, 1);
  const lastDay = new Date(
    target.getFullYear(),
    target.getMonth() + 1,
    0
  ).getDate();
  return new Date(
    target.getFullYear(),
    target.getMonth(),
    Math.min(date.getDate(), lastDay)
  );
}

export function addYears(date: Date, years: number): Date {
  return addMonths(date, years * 12);
}

/** The first day of the period of the view that contains the date. */
export function startOfPeriod(date: Date, view: CalendarView): Date {
  switch (view) {
    case 'day':
      return startOfDay(date);
    case 'month':
      return startOfMonth(date);
    case 'year':
      return startOfYear(date);
  }
}

/**
 * Compares the periods of the view that contain the dates, e.g. only the
 * months in the month view: negative if `a` comes first, 0 if equal.
 */
export function comparePeriod(a: Date, b: Date, view: CalendarView): number {
  return startOfPeriod(a, view).getTime() - startOfPeriod(b, view).getTime();
}

export function isSamePeriod(
  a: Date | null | undefined,
  b: Date | null | undefined,
  view: CalendarView
): boolean {
  return !!a && !!b && comparePeriod(a, b, view) === 0;
}

/** First year of the page of the year view that contains the year. */
export function yearPageStart(year: number): number {
  return year - (((year % YEARS_PER_PAGE) + YEARS_PER_PAGE) % YEARS_PER_PAGE);
}

/** Limits the date to `min` and `max`, if given. */
export function clampDate(
  date: Date,
  min: Date | null | undefined,
  max: Date | null | undefined
): Date {
  if (min && date < min) {
    return min;
  }
  if (max && date > max) {
    return max;
  }
  return date;
}

/**
 * Whether the period of the view that contains the date can be picked: it
 * overlaps `min`/`max`, and in the day view the filter accepts the day.
 */
export function isPeriodEnabled(
  date: Date,
  view: CalendarView,
  min: Date | null | undefined,
  max: Date | null | undefined,
  filter?: DateFilter | null
): boolean {
  if (min && comparePeriod(date, min, view) < 0) {
    return false;
  }
  if (max && comparePeriod(date, max, view) > 0) {
    return false;
  }
  return view !== 'day' || !filter || filter(date);
}

/** Orders the range so that `start` is not after `end`. */
export function normalizeRange(start: Date, end: Date): DateRange {
  return start <= end ? { start, end } : { start: end, end: start };
}
