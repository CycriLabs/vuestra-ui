import { DateRange } from '../date-picker/date-utils';
import { FilterOption } from '../filter-chip/filter-chip-menu';
import { RemoteSearch } from '../filter-chip/filter-chip-search';

/** Delay before a search applies what is typed, in milliseconds. */
export const SEARCH_DEBOUNCE = 300;

interface BaseFilter<T> {
  /** Translation key of the name of the filter, e.g. shown on its chip. */
  readonly label: string;
  /** Name of the query parameter; the key of the filter by default. */
  readonly param?: string;
  /** Hides the control, e.g. while there is only one option to pick. */
  readonly hidden?: () => boolean;
  /**
   * The value of the query parameter, or of `null` when it is missing. Unknown
   * values give the empty value.
   */
  parse(raw: string | null): T;
  /** The query parameter of the value; `null` for the empty value. */
  stringify(value: T): string | null;
}

/** Free text, shown as a search field. */
export interface SearchFilter extends BaseFilter<string> {
  readonly kind: 'search';
  /** Translation key of the placeholder; the label by default. */
  readonly placeholder?: string;
  /** Delay before typed text applies, in milliseconds. */
  readonly debounce: number;
}

/** One of the options, shown as a chip with a menu. */
export interface SelectFilter<T extends string> extends BaseFilter<T | null> {
  readonly kind: 'select';
  /** The options; read in a reactive context, e.g. from a query. */
  readonly options: () => readonly FilterOption<T>[];
  /** Offers a search field above the options, for long lists. */
  readonly searchable?: boolean;
  /**
   * Searches the options somewhere else, e.g. in the backend. Offers the
   * search field as well.
   */
  readonly remote?: RemoteSearch<T>;
}

/** Any number of the options, shown as a chip with a menu. */
export interface MultiSelectFilter<T extends string> extends BaseFilter<
  readonly T[]
> {
  readonly kind: 'multiSelect';
  /** The options; read in a reactive context, e.g. from a query. */
  readonly options: () => readonly FilterOption<T>[];
  /** Offers a search field above the options, for long lists. */
  readonly searchable?: boolean;
  /**
   * Searches the options somewhere else, e.g. in the backend. Offers the
   * search field as well.
   */
  readonly remote?: RemoteSearch<T>;
}

/** A day, shown as a chip with a calendar. */
export interface DateFilter extends BaseFilter<Date | null> {
  readonly kind: 'date';
}

/** A range of days, shown as a chip with a calendar. */
export interface DateRangeFilter extends BaseFilter<DateRange | null> {
  readonly kind: 'dateRange';
}

/**
 * A value without a control, e.g. set by a link from another page. The
 * feature shows it itself; clearing all filters clears it too.
 */
export interface ValueFilter<T extends string> extends BaseFilter<T | null> {
  readonly kind: 'value';
}

export type Filter =
  | SearchFilter
  | SelectFilter<string>
  | MultiSelectFilter<string>
  | DateFilter
  | DateRangeFilter
  | ValueFilter<string>;

export type FilterKind = Filter['kind'];

/** The filters of a page by their keys, in the order they are shown. */
export type FilterDefinitions = Record<string, Filter>;

/** The values of the filters by their keys. */
export type FilterValues<D extends FilterDefinitions> = {
  [K in keyof D]: ReturnType<D[K]['parse']>;
};

interface FilterConfig {
  label: string;
  param?: string;
  hidden?: () => boolean;
}

interface OptionsConfig<T extends string> extends FilterConfig {
  options: () => readonly FilterOption<T>[];
  /** Offers a search field above the options, for long lists. */
  searchable?: boolean;
  /**
   * Searches the options somewhere else, e.g. in the backend. Offers the
   * search field as well.
   */
  remote?: RemoteSearch<T>;
  /**
   * The known values; others in the URL are ignored. Leave out for values
   * that are only known later, e.g. IDs.
   */
  values?: readonly T[];
}

function known<T extends string>(values: readonly T[] | undefined) {
  return (value: string): value is T =>
    !values || values.some(candidate => candidate === value);
}

export function searchFilter(
  config: FilterConfig & { placeholder?: string; debounce?: number }
): SearchFilter {
  return {
    ...config,
    kind: 'search',
    debounce: config.debounce ?? SEARCH_DEBOUNCE,
    parse: raw => raw?.trim() ?? '',
    stringify: value => value.trim() || null,
  };
}

export function selectFilter<T extends string>(
  config: OptionsConfig<T>
): SelectFilter<T> {
  const isKnown = known(config.values);
  return {
    ...config,
    kind: 'select',
    parse: raw => (raw && isKnown(raw) ? raw : null),
    stringify: value => value || null,
  };
}

/** Kept in the URL comma separated, so the values must not contain commas. */
export function multiSelectFilter<T extends string>(
  config: OptionsConfig<T>
): MultiSelectFilter<T> {
  const isKnown = known(config.values);
  return {
    ...config,
    kind: 'multiSelect',
    parse: raw => (raw ? raw.split(',').filter(isKnown) : []),
    stringify: value => (value.length > 0 ? value.join(',') : null),
  };
}

/** Kept in the URL as local day, e.g. `2026-11-12`. */
export function dateFilter(config: FilterConfig): DateFilter {
  return {
    ...config,
    kind: 'date',
    parse: parseDay,
    stringify: value => (value ? formatDay(value) : null),
  };
}

/**
 * Kept in the URL as local days, e.g. `2026-11-01..2026-11-12`; either end
 * may be left open, e.g. `2026-11-01..`.
 */
export function dateRangeFilter(
  config: FilterConfig & {
    /**
     * The range without query parameter, e.g. the current quarter; read when
     * the filter is read. It isn't kept in the URL, doesn't count as set and
     * is shown again once the filter is cleared.
     */
    defaultValue?: () => DateRange;
  }
): DateRangeFilter {
  const { defaultValue, ...rest } = config;
  return {
    ...rest,
    kind: 'dateRange',
    parse: raw => parseDayRange(raw) ?? defaultValue?.() ?? null,
    stringify: value => {
      const formatted = formatDayRange(value);
      return defaultValue && formatted === formatDayRange(defaultValue())
        ? null
        : formatted;
    },
  };
}

export function valueFilter<T extends string = string>(
  config: { param?: string; values?: readonly T[] } = {}
): ValueFilter<T> {
  const isKnown = known(config.values);
  return {
    ...config,
    kind: 'value',
    // not shown, so without name
    label: '',
    parse: raw => (raw && isKnown(raw) ? raw : null),
    stringify: value => value || null,
  };
}

const DAY = /^(\d{4})-(\d{2})-(\d{2})$/;
const RANGE_SEPARATOR = '..';

/** The local day, e.g. `2026-11-12`. */
export function formatDay(day: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${day.getFullYear()}-${pad(day.getMonth() + 1)}-${pad(day.getDate())}`;
}

/** The local day of e.g. `2026-11-12`; `null` for anything else. */
export function parseDay(value: string | null): Date | null {
  const match = value ? DAY.exec(value) : null;
  if (!match) {
    return null;
  }
  const [year, month, date] = match.slice(1).map(Number);
  const day = new Date(year, month - 1, date);
  // rejects days that roll over, e.g. 2026-02-30
  return day.getMonth() === month - 1 && day.getDate() === date ? day : null;
}

export function parseDayRange(value: string | null): DateRange | null {
  const [start, end, ...rest] = value?.split(RANGE_SEPARATOR) ?? [];
  if (end === undefined || rest.length > 0) {
    return null;
  }
  const range = { start: parseDay(start), end: parseDay(end) };
  return range.start || range.end ? range : null;
}

export function formatDayRange(range: DateRange | null): string | null {
  if (!range?.start && !range?.end) {
    return null;
  }
  const day = (date: Date | null) => (date ? formatDay(date) : '');
  return `${day(range.start)}${RANGE_SEPARATOR}${day(range.end)}`;
}
