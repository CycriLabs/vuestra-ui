/** What the date picker picks; `date` by default. */
export type DatePickerMode = 'date' | 'time' | 'datetime' | 'month' | 'year';

type DatePart = 'day' | 'month' | 'year' | 'hour' | 'minute';

/** Numeric formats, so that the shown text can be typed back. */
const FORMAT_OPTIONS: Record<DatePickerMode, Intl.DateTimeFormatOptions> = {
  date: { year: 'numeric', month: '2-digit', day: '2-digit' },
  datetime: {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  },
  time: { hour: '2-digit', minute: '2-digit' },
  month: { year: 'numeric', month: '2-digit' },
  year: { year: 'numeric' },
};

/**
 * The values are Gregorian dates, so the text and the names use the Gregorian
 * calendar and the digits 0-9 in all locales, e.g. 2026 instead of the
 * Buddhist 2569 in `th-TH` or `٢٠٢٦` in `ar-EG`.
 */
export const GREGORIAN_LATIN: Intl.DateTimeFormatOptions = {
  calendar: 'gregory',
  numberingSystem: 'latn',
};

const PARTS: DatePart[] = ['day', 'month', 'year', 'hour', 'minute'];

/** 22 November 2026, 15:30: every part differs, and the hour is past noon. */
const SAMPLE = new Date(2026, 10, 22, 15, 30);

export function modeHasDate(mode: DatePickerMode): boolean {
  return mode !== 'time';
}

export function modeHasTime(mode: DatePickerMode): boolean {
  return mode === 'time' || mode === 'datetime';
}

function formatter(mode: DatePickerMode, locale: string) {
  return new Intl.DateTimeFormat(locale, {
    ...FORMAT_OPTIONS[mode],
    ...GREGORIAN_LATIN,
  });
}

/** The date as typed in the locale, e.g. `27.10.2026` or `10/27/2026`. */
export function formatDate(
  date: Date | null | undefined,
  mode: DatePickerMode,
  locale: string
): string {
  return date ? formatter(mode, locale).format(date) : '';
}

/**
 * The format as a placeholder, e.g. `DD.MM.YYYY` or `MM/DD/YYYY, hh:mm AM`.
 * Uses the same letters for all locales.
 */
export function formatPattern(mode: DatePickerMode, locale: string): string {
  const placeholders: Partial<Record<Intl.DateTimeFormatPartTypes, string>> = {
    day: 'DD',
    month: 'MM',
    year: 'YYYY',
    hour: 'hh',
    minute: 'mm',
  };
  return formatter(mode, locale)
    .formatToParts(SAMPLE)
    .map(part => placeholders[part.type] ?? part.value)
    .join('');
}

/**
 * Parses text typed in the format of the locale; the numbers are read in the
 * order of the locale, separators are free (`27.10.26`, `27 10 2026`). ISO
 * dates (`2026-10-27`) are accepted, too. Two-digit years are in this century.
 * The parts the mode lacks are taken from `reference`, e.g. the day in the time
 * mode.
 *
 * @returns the date, `null` for empty text or `undefined` if it is invalid
 */
export function parseDate(
  text: string,
  mode: DatePickerMode,
  locale: string,
  reference: Date | null = null
): Date | null | undefined {
  const trimmed = toLatinDigits(text).trim();
  if (!trimmed) {
    return null;
  }

  const format = formatter(mode, locale);
  const sampleParts = format.formatToParts(SAMPLE);
  const order = sampleParts
    .map(part => part.type)
    .filter((type): type is DatePart => PARTS.includes(type as DatePart));
  const twelveHours = sampleParts.some(part => part.type === 'dayPeriod');

  const iso = /^(\d{4})-(\d{1,2})(?:-(\d{1,2}))?/.exec(trimmed);
  const numbers = (iso ? trimmed.slice(iso[0].length) : trimmed).match(/\d+/g);
  const values: Partial<Record<DatePart, number>> = {};
  if (iso && modeHasDate(mode)) {
    values.year = Number(iso[1]);
    values.month = Number(iso[2]);
    values.day = iso[3] ? Number(iso[3]) : undefined;
    const time = numbers ?? [];
    values.hour = time[0] === undefined ? undefined : Number(time[0]);
    values.minute = time[1] === undefined ? undefined : Number(time[1]);
  } else {
    if (!numbers || numbers.length > order.length) {
      return undefined;
    }
    order.forEach((part, index) => {
      if (numbers[index] !== undefined) {
        values[part] = Number(numbers[index]);
      }
    });
  }

  const base = reference ?? new Date();
  let year = values.year ?? (mode === 'time' ? base.getFullYear() : undefined);
  if (year !== undefined && year < 100) {
    year += 2000;
  }
  const month =
    mode === 'year'
      ? 1
      : (values.month ?? (mode === 'time' ? base.getMonth() + 1 : undefined));
  const day =
    mode === 'year' || mode === 'month'
      ? 1
      : (values.day ?? (mode === 'time' ? base.getDate() : undefined));
  let hour = modeHasTime(mode) ? values.hour : 0;
  // a missing minute is 0, e.g. `9` for 9:00 in the time mode
  const minute = modeHasTime(mode) ? (values.minute ?? 0) : 0;
  if (
    year === undefined ||
    month === undefined ||
    day === undefined ||
    hour === undefined
  ) {
    return undefined;
  }

  if (modeHasTime(mode) && twelveHours) {
    const pm = isPm(trimmed, locale);
    if (pm !== null) {
      if (hour < 1 || hour > 12) {
        return undefined;
      }
      hour = (hour % 12) + (pm ? 12 : 0);
    }
  }

  const date = new Date(year, month - 1, day, hour, minute);
  const valid =
    year >= 1 &&
    year <= 9999 &&
    date.getMonth() === month - 1 &&
    date.getDate() === day &&
    hour <= 23 &&
    minute <= 59;
  if (!valid) {
    return undefined;
  }
  // years before 100 are mapped to 19xx by the Date constructor
  date.setFullYear(year);
  return date;
}

/** Whether the locale shows the hours from 1 to 12 with a day period. */
export function usesTwelveHours(locale: string): boolean {
  const { hourCycle } = new Intl.DateTimeFormat(locale, {
    hour: 'numeric',
  }).resolvedOptions();
  return hourCycle === 'h11' || hourCycle === 'h12';
}

/** The names of the morning and the afternoon in the locale, e.g. AM and PM. */
export function dayPeriods(locale: string): { am: string; pm: string } {
  const period = (hour: number) =>
    new Intl.DateTimeFormat(locale, { hour: 'numeric', hour12: true })
      .formatToParts(new Date(2026, 0, 1, hour))
      .find(part => part.type === 'dayPeriod')?.value ?? '';
  return { am: period(3) || 'AM', pm: period(15) || 'PM' };
}

/**
 * Replaces the decimal digits of other scripts, e.g. Arabic-Indic `٠٧` or
 * Devanagari `०७`, by 0-9, so that native input is parsed as well.
 */
export function toLatinDigits(text: string): string {
  return text.replace(/\p{Nd}/gu, digit => {
    const code = digit.codePointAt(0) ?? 0;
    // decimal digits are encoded in runs from 0 to 9 in every script
    let zero = code;
    while (code - zero < 9 && /\p{Nd}/u.test(String.fromCodePoint(zero - 1))) {
      zero--;
    }
    return String(code - zero);
  });
}

/**
 * Whether the text names the afternoon (`true`), the morning (`false`) or
 * neither (`null`), in the day periods of the locale or as `am`/`pm`.
 */
function isPm(text: string, locale: string): boolean | null {
  const lower = text.toLocaleLowerCase(locale);
  const periods = dayPeriods(locale);
  const pm = periods.pm.toLocaleLowerCase(locale);
  const am = periods.am.toLocaleLowerCase(locale);
  if ((pm && lower.includes(pm)) || /\bp\.?\s?m?\.?\s*$/.test(lower)) {
    return true;
  }
  if ((am && lower.includes(am)) || /\ba\.?\s?m?\.?\s*$/.test(lower)) {
    return false;
  }
  return null;
}
