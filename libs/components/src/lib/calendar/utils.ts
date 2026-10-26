/** Regions whose weeks start on Sunday (CLDR week data). */
// prettier-ignore
const SUNDAY_REGIONS = new Set([
  'AG', 'AS', 'BD', 'BR', 'BS', 'BT', 'BW', 'BZ', 'CA', 'CN', 'CO', 'DM',
  'DO', 'ET', 'GT', 'GU', 'HK', 'HN', 'ID', 'IL', 'IN', 'JM', 'JP', 'KE',
  'KH', 'KR', 'LA', 'MH', 'MM', 'MO', 'MT', 'MX', 'MZ', 'NI', 'NP', 'PA',
  'PE', 'PH', 'PK', 'PR', 'PT', 'PY', 'SA', 'SG', 'SV', 'TH', 'TT', 'TW',
  'UM', 'US', 'VE', 'VI', 'WS', 'YE', 'ZA', 'ZW',
]);

/** Regions whose weeks start on Saturday (CLDR week data). */
// prettier-ignore
const SATURDAY_REGIONS = new Set([
  'AE', 'AF', 'BH', 'DJ', 'DZ', 'EG', 'IQ', 'IR', 'JO', 'KW', 'LY', 'OM',
  'QA', 'SD', 'SY',
]);

interface WeekInfo {
  firstDay: number;
}

type LocaleWithWeekInfo = Intl.Locale & {
  getWeekInfo?: () => WeekInfo;
  weekInfo?: WeekInfo;
};

/**
 * First day of the week of the locale, 1 (Monday) to 7 (Sunday). Uses the
 * week info of `Intl.Locale` where the browser supports it and else the
 * region of the locale; Monday if the locale has no region.
 */
export function firstDayOfWeek(locale: string): number {
  let intlLocale: LocaleWithWeekInfo;
  try {
    intlLocale = new Intl.Locale(locale) as LocaleWithWeekInfo;
  } catch {
    return 1;
  }
  const weekInfo = intlLocale.getWeekInfo?.() ?? intlLocale.weekInfo;
  if (weekInfo?.firstDay) {
    return weekInfo.firstDay;
  }
  const region = intlLocale.maximize().region ?? '';
  if (SUNDAY_REGIONS.has(region)) {
    return 7;
  }
  return SATURDAY_REGIONS.has(region) ? 6 : 1;
}

/** First day of the month of the date at midnight local time. */
export function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

/** ISO 8601 date of the local day, e.g. `2026-10-26`. */
export function isoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

/**
 * The weeks containing a day of the month, each with seven days starting with
 * `firstDay` (1 for Monday to 7 for Sunday).
 */
export function calendarWeeks(month: Date, firstDay: number): Date[][] {
  const first = startOfMonth(month);
  // Date#getDay counts from 0 for Sunday
  const offset = (first.getDay() - (firstDay % 7) + 7) % 7;
  const daysInMonth = new Date(
    first.getFullYear(),
    first.getMonth() + 1,
    0
  ).getDate();
  const weekCount = Math.ceil((offset + daysInMonth) / 7);

  const weeks: Date[][] = [];
  for (let week = 0; week < weekCount; week++) {
    const days: Date[] = [];
    for (let weekday = 0; weekday < 7; weekday++) {
      days.push(
        new Date(
          first.getFullYear(),
          first.getMonth(),
          1 - offset + week * 7 + weekday
        )
      );
    }
    weeks.push(days);
  }
  return weeks;
}
