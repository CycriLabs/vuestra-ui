import {
  addMonths,
  addYears,
  clampDate,
  comparePeriod,
  isPeriodEnabled,
  normalizeRange,
  yearPageStart,
} from './date-utils';

describe('date utils', () => {
  it('should keep the day of the month or use the last day when adding months', () => {
    expect(addMonths(new Date(2026, 0, 31), 1)).toEqual(new Date(2026, 1, 28));
    expect(addMonths(new Date(2026, 2, 15), -3)).toEqual(
      new Date(2025, 11, 15)
    );
    expect(addYears(new Date(2028, 1, 29), 1)).toEqual(new Date(2029, 1, 28));
  });

  it('should compare dates by the period of the view', () => {
    const a = new Date(2026, 9, 1);
    const b = new Date(2026, 9, 31);

    expect(comparePeriod(a, b, 'day')).toBeLessThan(0);
    expect(comparePeriod(a, b, 'month')).toBe(0);
    expect(comparePeriod(a, new Date(2026, 0, 1), 'year')).toBe(0);
  });

  it('should start the year pages at multiples of the page size', () => {
    expect(yearPageStart(2026)).toBe(2016);
    expect(yearPageStart(2016)).toBe(2016);
    expect(yearPageStart(2015)).toBe(1992);
  });

  it('should clamp dates to min and max', () => {
    const min = new Date(2026, 0, 10);
    const max = new Date(2026, 0, 20);

    expect(clampDate(new Date(2026, 0, 1), min, max)).toBe(min);
    expect(clampDate(new Date(2026, 0, 30), min, max)).toBe(max);
    expect(clampDate(new Date(2026, 0, 15), null, null)).toEqual(
      new Date(2026, 0, 15)
    );
  });

  it('should enable periods that overlap min and max', () => {
    const min = new Date(2026, 9, 15);

    expect(isPeriodEnabled(new Date(2026, 9, 14), 'day', min, null)).toBe(
      false
    );
    expect(isPeriodEnabled(new Date(2026, 9, 1), 'month', min, null)).toBe(
      true
    );
    expect(isPeriodEnabled(new Date(2026, 8, 30), 'month', min, null)).toBe(
      false
    );
  });

  it('should apply the date filter in the day view only', () => {
    const weekdays = (date: Date) => date.getDay() !== 0;
    const sunday = new Date(2026, 9, 25);

    expect(isPeriodEnabled(sunday, 'day', null, null, weekdays)).toBe(false);
    expect(isPeriodEnabled(sunday, 'month', null, null, weekdays)).toBe(true);
  });

  it('should order ranges', () => {
    const a = new Date(2026, 9, 1);
    const b = new Date(2026, 9, 5);

    expect(normalizeRange(b, a)).toEqual({ start: a, end: b });
  });
});
