import { computed } from '@angular/core';
import { isoDate } from '@vuestra/components/calendar';
import {
  EarningsEventStatus,
  EarningsScope,
  EarningsScopes,
} from '@vuestra/finances/api';
import { linkedQueryParam } from '@vuestra/utilities/inject';
import {
  addMonths,
  endOfMonth,
  isValid,
  parseISO,
  startOfMonth,
} from 'date-fns';

export type EarningsView = 'list' | 'month';

/** Events shown: all, only the upcoming or only the reported ones. */
export type EarningsPeriod = 'ALL' | EarningsEventStatus;

export const EarningsPeriods: EarningsPeriod[] = [
  'ALL',
  'UPCOMING',
  'REPORTED',
];

/** Months before and after today the calendar shows by default. */
export const EARNINGS_DEFAULT_MONTHS = 3;

const MONTH_PATTERN = /^\d{4}-\d{2}$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function parseDate(value: string | null, pattern: RegExp): Date | null {
  if (!value || !pattern.test(value)) {
    return null;
  }
  const date = parseISO(value);
  return isValid(date) ? date : null;
}

/**
 * Filters of the earnings page, kept in the query parameters: the view, the
 * scope, the period, the range of the list and the month of the month view.
 * Defaults are left out of the URL. Call in an injection context.
 */
export function earningsParams(today = new Date()) {
  const viewParam = linkedQueryParam<EarningsView | null>('view', {
    parse: value => (value === 'month' ? 'month' : null),
  });
  const scopeParam = linkedQueryParam<EarningsScope | null>('scope', {
    parse: value => EarningsScopes.find(scope => scope === value) ?? null,
  });
  const periodParam = linkedQueryParam<EarningsPeriod | null>('period', {
    parse: value =>
      EarningsPeriods.find(period => period !== 'ALL' && period === value) ??
      null,
  });
  const fromParam = linkedQueryParam<string | null>('from');
  const toParam = linkedQueryParam<string | null>('to');
  const monthParam = linkedQueryParam<string | null>('month');

  const defaultFrom = addMonths(today, -EARNINGS_DEFAULT_MONTHS);
  const defaultTo = addMonths(today, EARNINGS_DEFAULT_MONTHS);

  const view = computed<EarningsView>(() => viewParam() ?? 'list');
  const scope = computed<EarningsScope>(() => scopeParam() ?? 'ALL');
  const period = computed<EarningsPeriod>(() => periodParam() ?? 'ALL');
  /** Start of the range of the list view. */
  const from = computed(
    () => parseDate(fromParam(), DATE_PATTERN) ?? defaultFrom
  );
  /** End of the range of the list view. */
  const to = computed(() => parseDate(toParam(), DATE_PATTERN) ?? defaultTo);
  /** First day of the month of the month view. */
  const month = computed(() =>
    startOfMonth(parseDate(monthParam(), MONTH_PATTERN) ?? today)
  );
  /**
   * ISO dates of the range to load: the range of the list or the shown month.
   */
  const range = computed(() =>
    view() === 'month'
      ? { from: isoDate(month()), to: isoDate(endOfMonth(month())) }
      : { from: isoDate(from()), to: isoDate(to()) }
  );

  return {
    view,
    scope,
    period,
    from,
    to,
    month,
    range,
    setView: (value: EarningsView) =>
      viewParam.set(value === 'list' ? null : value),
    setScope: (value: EarningsScope) =>
      scopeParam.set(value === 'ALL' ? null : value),
    setPeriod: (value: EarningsPeriod) =>
      periodParam.set(value === 'ALL' ? null : value),
    setRange: (start: Date, end: Date) => {
      fromParam.set(isoDate(start));
      toParam.set(isoDate(end));
    },
    resetRange: () => {
      fromParam.set(null);
      toParam.set(null);
    },
    setMonth: (value: Date) => {
      const shown = isoDate(startOfMonth(value)).slice(0, 7);
      monthParam.set(shown === isoDate(today).slice(0, 7) ? null : shown);
    },
  };
}
