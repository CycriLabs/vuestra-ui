import { calendarWeeks, isoDate } from '../calendar/utils';
import { cva } from '../core';
import {
  addDays,
  addMonths,
  addYears,
  CalendarView,
  comparePeriod,
  DateFilter,
  DateRange,
  isPeriodEnabled,
  isSamePeriod,
  PERIOD_COLUMNS,
  startOfPeriod,
  YEARS_PER_PAGE,
  yearPageStart,
} from './date-utils';
import { GREGORIAN_LATIN } from './date-format';

/** A day, month or year of the grid of the calendar. */
export interface CalendarCell {
  date: Date;
  key: string;
  label: string;
  ariaLabel: string;
  /** A day of the previous or next month in the day view. */
  outside: boolean;
  today: boolean;
  selected: boolean;
  disabled: boolean;
  rangeStart: boolean;
  rangeEnd: boolean;
  /** Between start and end of the range, or of its preview while picking. */
  inRange: boolean;
  className: string;
}

/** The coarser view to switch to from the header, and back to drill down. */
export const COARSER_VIEW: Record<CalendarView, CalendarView | null> = {
  day: 'month',
  month: 'year',
  year: null,
};
export const FINER_VIEW: Record<CalendarView, CalendarView | null> = {
  day: null,
  month: 'day',
  year: 'month',
};

export const cellClass = cva(
  'group-focus-visible/cell:ring-ring mx-auto flex items-center justify-center rounded-(--date-picker-calendar-cell-radius) border text-sm tabular-nums group-focus-visible/cell:ring-2',
  {
    variants: {
      size: { day: 'size-9', period: 'h-9 w-full max-w-16 px-1' },
      state: {
        default:
          'cursor-pointer hover:bg-(--date-picker-calendar-cell-hover-background)',
        selected:
          'cursor-pointer bg-(--date-picker-calendar-cell-selected-background) text-(--date-picker-calendar-cell-selected-foreground)',
        disabled: 'cursor-not-allowed line-through opacity-40',
      },
      outside: { true: '', false: '' },
      today: { true: 'font-semibold', false: 'border-transparent' },
    },
    compoundVariants: [
      {
        outside: true,
        state: ['default', 'disabled'],
        class: 'text-muted-foreground',
      },
      {
        today: true,
        state: ['default', 'disabled'],
        class: 'border-(--date-picker-calendar-today-border)',
      },
      { today: true, state: 'selected', class: 'border-transparent' },
    ],
  }
);

/** Splits the items into rows of `size` items. */
function chunk<T>(items: T[], size: number): T[][] {
  const rows: T[][] = [];
  for (let index = 0; index < items.length; index += size) {
    rows.push(items.slice(index, index + size));
  }
  return rows;
}

/** The dates of the cells of the view around the active date, by row. */
export function viewDates(
  view: CalendarView,
  active: Date,
  firstDay: number
): Date[][] {
  switch (view) {
    case 'day':
      return calendarWeeks(active, firstDay);
    case 'month':
      return chunk(
        Array.from(
          { length: 12 },
          (_, month) => new Date(active.getFullYear(), month, 1)
        ),
        PERIOD_COLUMNS
      );
    case 'year': {
      const first = yearPageStart(active.getFullYear());
      return chunk(
        Array.from(
          { length: YEARS_PER_PAGE },
          (_, index) => new Date(first + index, 0, 1)
        ),
        PERIOD_COLUMNS
      );
    }
  }
}

/** Identifies the cell of the date: `2026-10-26`, `2026-10` or `2026`. */
export function cellKey(date: Date, view: CalendarView): string {
  return isoDate(startOfPeriod(date, view)).slice(
    0,
    view === 'day' ? 10 : view === 'month' ? 7 : 4
  );
}

/** Moves by days, months or years depending on the view. */
export function step(view: CalendarView, date: Date, count: number): Date {
  switch (view) {
    case 'day':
      return addDays(date, count);
    case 'month':
      return addMonths(date, count);
    case 'year':
      return addYears(date, count);
  }
}

/** Moves by the period shown at once: a month, a year or a page of years. */
export function periodStep(
  view: CalendarView,
  date: Date,
  count: number
): Date {
  switch (view) {
    case 'day':
      return addMonths(date, count);
    case 'month':
      return addYears(date, count);
    case 'year':
      return addYears(date, count * YEARS_PER_PAGE);
  }
}

/**
 * The day of the period shown around the date that is closest to the limit in
 * the direction: its last day for -1 (towards `min`), its first day for 1.
 */
export function periodEdge(
  view: CalendarView,
  date: Date,
  direction: -1 | 1
): Date {
  const after = direction < 0 ? 1 : 0;
  const day = direction < 0 ? 0 : 1;
  switch (view) {
    case 'day':
      return new Date(date.getFullYear(), date.getMonth() + after, day);
    case 'month':
      return new Date(date.getFullYear() + after, 0, day);
    case 'year':
      return new Date(
        yearPageStart(date.getFullYear()) + after * YEARS_PER_PAGE,
        0,
        day
      );
  }
}

/** What the cells of a view depend on besides their date. */
export interface CellContext {
  view: CalendarView;
  active: Date;
  today: Date;
  /** The picked date or the picked start and end of the range. */
  selected: (Date | null | undefined)[];
  /** The range including the preview of its end while picking it. */
  range: DateRange | null;
  min: Date | null;
  max: Date | null;
  dateFilter: DateFilter | null;
  formats: CalendarFormats;
}

export function createCell(date: Date, context: CellContext): CalendarCell {
  const { view, range, formats } = context;
  const selected = context.selected.some(picked =>
    isSamePeriod(date, picked, view)
  );
  const disabled = !isPeriodEnabled(
    date,
    view,
    context.min,
    context.max,
    context.dateFilter
  );
  const outside =
    view === 'day' && date.getMonth() !== context.active.getMonth();
  const today = isSamePeriod(date, context.today, view);
  return {
    date,
    key: cellKey(date, view),
    label:
      view === 'day'
        ? String(date.getDate())
        : view === 'month'
          ? formats.monthShort.format(date)
          : formats.year.format(date),
    ariaLabel: formats[view === 'day' ? 'day' : view].format(date),
    outside,
    today,
    selected,
    disabled,
    rangeStart: isSamePeriod(date, range?.start, view),
    rangeEnd: isSamePeriod(date, range?.end, view),
    inRange:
      !!range?.start &&
      !!range.end &&
      comparePeriod(date, range.start, view) >= 0 &&
      comparePeriod(date, range.end, view) <= 0,
    className: cellClass({
      size: view === 'day' ? 'day' : 'period',
      state: selected ? 'selected' : disabled ? 'disabled' : 'default',
      outside,
      today,
    }),
  };
}

/** The first (-1) or last (1) cell of the row of the date. */
export function rowEdge(
  view: CalendarView,
  rows: CalendarCell[][],
  date: Date,
  edge: -1 | 1
): Date {
  const key = cellKey(date, view);
  const row = rows.find(cells => cells.some(cell => cell.key === key));
  const cell = row?.[edge < 0 ? 0 : row.length - 1];
  if (!cell) {
    return date;
  }
  // keep the day of the month or year in the coarser views
  switch (view) {
    case 'day':
      return cell.date;
    case 'month':
      return addMonths(date, cell.date.getMonth() - date.getMonth());
    case 'year':
      return addYears(date, cell.date.getFullYear() - date.getFullYear());
  }
}

/** The shown month, year or page of years, e.g. `October 2026`. */
export function periodLabel(
  view: CalendarView,
  date: Date,
  locale: string
): string {
  switch (view) {
    case 'day':
      return new Intl.DateTimeFormat(locale, {
        ...GREGORIAN_LATIN,
        month: 'long',
        year: 'numeric',
      }).format(date);
    case 'month':
      return new Intl.DateTimeFormat(locale, {
        ...GREGORIAN_LATIN,
        year: 'numeric',
      }).format(date);
    case 'year': {
      const first = yearPageStart(date.getFullYear());
      return `${first} – ${first + YEARS_PER_PAGE - 1}`;
    }
  }
}

export type CalendarFormats = ReturnType<typeof calendarFormats>;

/** The formats of the labels of the cells in the locale. */
export function calendarFormats(locale: string) {
  const format = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { ...GREGORIAN_LATIN, ...options });
  return {
    day: format({ dateStyle: 'full' }),
    month: format({ month: 'long', year: 'numeric' }),
    monthShort: format({ month: 'short' }),
    year: format({ year: 'numeric' }),
  };
}

/** The short and long names of the days of a week in the locale. */
export function weekdayNames(
  week: Date[],
  locale: string
): { short: string; long: string }[] {
  const format = (weekday: 'short' | 'long') =>
    new Intl.DateTimeFormat(locale, { ...GREGORIAN_LATIN, weekday });
  const short = format('short');
  const long = format('long');
  return week.map(day => ({
    short: short.format(day),
    long: long.format(day),
  }));
}
