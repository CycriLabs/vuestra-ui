import { inject, Pipe, PipeTransform } from '@angular/core';
import { TranslocoLocaleService } from '@jsverse/transloco-locale';
// single functions, the main entry point adds all of date-fns to the bundle
import { differenceInCalendarDays } from 'date-fns/differenceInCalendarDays';
import { differenceInCalendarMonths } from 'date-fns/differenceInCalendarMonths';
import { differenceInCalendarYears } from 'date-fns/differenceInCalendarYears';
import { differenceInHours } from 'date-fns/differenceInHours';
import { differenceInMinutes } from 'date-fns/differenceInMinutes';
import { parseISO } from 'date-fns/parseISO';

const formatters = new Map<string, Intl.RelativeTimeFormat>();

function formatter(locale: string): Intl.RelativeTimeFormat {
  let rtf = formatters.get(locale);
  if (!rtf) {
    rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
    formatters.set(locale, rtf);
  }
  return rtf;
}

/**
 * A date relative to `now` in the words of `locale`, e.g. "now",
 * "5 minutes ago", "3 hours ago", "yesterday", "last week", "2 months ago",
 * or "in 2 days" for future dates. A plain `yyyy-MM-dd` is a local day.
 */
export function formatTimeAgo(
  value: Date | string | number,
  locale: string,
  now: Date = new Date()
): string {
  const date = typeof value === 'string' ? parseISO(value) : new Date(value);
  const rtf = formatter(locale);

  const minutes = differenceInMinutes(date, now);
  if (Math.abs(minutes) < 1) {
    return rtf.format(0, 'second');
  }
  if (Math.abs(minutes) < 60) {
    return rtf.format(minutes, 'minute');
  }
  const days = differenceInCalendarDays(date, now);
  if (days === 0) {
    return rtf.format(differenceInHours(date, now), 'hour');
  }
  if (Math.abs(days) < 7) {
    return rtf.format(days, 'day');
  }
  const months = differenceInCalendarMonths(date, now);
  if (Math.abs(days) < 28 || months === 0) {
    return rtf.format(Math.trunc(days / 7), 'week');
  }
  if (Math.abs(months) < 12) {
    return rtf.format(months, 'month');
  }
  return rtf.format(differenceInCalendarYears(date, now), 'year');
}

/**
 * Formats a date relative to now in the active locale, e.g. "3 hours ago" or
 * "yesterday" (see {@link formatTimeAgo}). Nullish values render empty.
 *
 * @example
 * <span [title]="issue.updated | translocoDate">{{ issue.updated | timeAgo }}</span>
 */
@Pipe({ name: 'timeAgo', pure: false })
export class TimeAgoPipe implements PipeTransform {
  private readonly localeService = inject(TranslocoLocaleService);

  transform(
    value: Date | string | number | null | undefined,
    now?: Date
  ): string {
    if (value === null || value === undefined || value === '') {
      return '';
    }
    return formatTimeAgo(value, this.localeService.getLocale(), now);
  }
}
