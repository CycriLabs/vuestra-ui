import cronstrue from 'cronstrue';
import 'cronstrue/locales/de';

/** Ready-made timings of a schedule; `custom` takes any cron expression. */
export const SCHEDULE_PRESETS = [
  'every-5-minutes',
  'every-15-minutes',
  'hourly',
  'daily',
  'weekly',
  'monthly',
  'custom',
] as const;
export type SchedulePreset = (typeof SCHEDULE_PRESETS)[number];

/** Day-of-week names of Quartz, Monday first. */
export const WEEKDAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

/** What a preset needs besides itself: a time, a weekday, a day of month. */
export interface ScheduleTiming {
  preset: SchedulePreset;
  /** Time of day as `HH:mm`, for daily, weekly and monthly. */
  time: string;
  /** Quartz weekday, e.g. `MON`, for weekly. */
  weekday: string;
  /** 1 to 28, for monthly. */
  dayOfMonth: number | null;
}

export const DEFAULT_TIMING: ScheduleTiming = {
  preset: 'daily',
  time: '06:00',
  weekday: 'MON',
  dayOfMonth: 1,
};

function timeParts(time: string): [number, number] {
  const [hour = 0, minute = 0] = time.split(':').map(Number);
  return [hour, minute];
}

/** The Quartz cron expression of a preset; `null` for `custom`. */
export function buildCron(timing: ScheduleTiming): string | null {
  const [hour, minute] = timeParts(timing.time);
  switch (timing.preset) {
    case 'every-5-minutes':
      return '0 0/5 * * * ?';
    case 'every-15-minutes':
      return '0 0/15 * * * ?';
    case 'hourly':
      return '0 0 * * * ?';
    case 'daily':
      return `0 ${minute} ${hour} * * ?`;
    case 'weekly':
      return `0 ${minute} ${hour} ? * ${timing.weekday}`;
    case 'monthly':
      return `0 ${minute} ${hour} ${timing.dayOfMonth ?? 1} * ?`;
    default:
      return null;
  }
}

const pad = (value: string) => value.padStart(2, '0');

/**
 * The preset that builds a cron expression, to edit a schedule with it;
 * `custom` for any other expression.
 */
export function detectTiming(cron: string): ScheduleTiming {
  const expression = normalizeCron(cron);
  const fixed = SCHEDULE_PRESETS.find(
    preset =>
      ['every-5-minutes', 'every-15-minutes', 'hourly'].includes(preset) &&
      buildCron({ ...DEFAULT_TIMING, preset }) === expression
  );
  if (fixed) {
    return { ...DEFAULT_TIMING, preset: fixed };
  }
  const match =
    /^0 ([0-5]?\d) ([01]?\d|2[0-3]) (\*|\?|[1-9]|1\d|2[0-8]) \* (\?|\*|MON|TUE|WED|THU|FRI|SAT|SUN)$/.exec(
      expression
    );
  if (match) {
    const [, minute, hour, day, weekday] = match;
    const time = `${pad(hour)}:${pad(minute)}`;
    if (day === '*' && weekday === '?') {
      return { ...DEFAULT_TIMING, preset: 'daily', time };
    }
    if (day === '?' && WEEKDAYS.includes(weekday)) {
      return { ...DEFAULT_TIMING, preset: 'weekly', time, weekday };
    }
    if (/^\d+$/.test(day) && weekday === '?') {
      return {
        ...DEFAULT_TIMING,
        preset: 'monthly',
        time,
        dayOfMonth: Number(day),
      };
    }
  }
  return { ...DEFAULT_TIMING, preset: 'custom' };
}

/** The expression with single spaces between its fields. */
export function normalizeCron(cron: string): string {
  return cron.trim().replace(/\s+/g, ' ');
}

/** Whether an expression has the 6 or 7 fields of a Quartz expression. */
export function hasQuartzFields(cron: string): boolean {
  const fields = cron.trim().split(/\s+/).filter(Boolean).length;
  return fields === 6 || fields === 7;
}

/** Languages cronstrue describes in; others fall back to English. */
const CRON_LOCALES = ['en', 'de'];

/** Whether the locale writes times with 24 hours, e.g. `17:00`. */
function uses24Hours(locale: string): boolean {
  const hourCycle = new Intl.DateTimeFormat(locale, {
    hour: 'numeric',
  }).resolvedOptions().hourCycle;
  return hourCycle === 'h23' || hourCycle === 'h24';
}

/**
 * Describes a Quartz cron expression in words, e.g. `0 0 17 ? * MON-FRI` as
 * "At 05:00 PM, Monday through Friday"; `null` if it is no valid expression.
 * The times are those of the schedule's time zone.
 */
export function describeCron(cron: string, lang: string): string | null {
  if (!hasQuartzFields(cron)) {
    return null;
  }
  const locale = CRON_LOCALES.includes(lang) ? lang : 'en';
  try {
    return cronstrue.toString(cron.trim(), {
      locale,
      use24HourTimeFormat: uses24Hours(lang),
      throwExceptionOnParseError: true,
    });
  } catch {
    return null;
  }
}
