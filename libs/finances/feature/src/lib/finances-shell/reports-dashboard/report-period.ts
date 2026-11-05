import { addMonths, endOfMonth, startOfMonth } from '@vuestra/core/time';
import { ReportInterval } from '@vuestra/finances/api';

export const REPORT_PRESETS = [
  'this-month',
  'last-month',
  'this-year',
  'last-12-months',
  'last-year',
] as const;

export type ReportPreset = (typeof REPORT_PRESETS)[number];

export interface ReportPeriod {
  start: Date;
  end: Date;
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** The period of a preset, relative to `today`. */
export function presetPeriod(preset: ReportPreset, today: Date): ReportPeriod {
  const year = today.getFullYear();
  switch (preset) {
    case 'this-month':
      return { start: startOfMonth(today), end: today };
    case 'last-month': {
      const lastMonth = addMonths(today, -1);
      return { start: startOfMonth(lastMonth), end: endOfMonth(lastMonth) };
    }
    case 'this-year':
      return { start: new Date(year, 0, 1), end: today };
    case 'last-12-months':
      return { start: startOfMonth(addMonths(today, -11)), end: today };
    case 'last-year':
      return {
        start: new Date(year - 1, 0, 1),
        end: new Date(year - 1, 11, 31),
      };
  }
}

/** The preset matching the period, if any. */
export function matchingPreset(
  period: ReportPeriod,
  today: Date
): ReportPreset | null {
  return (
    REPORT_PRESETS.find(preset => {
      const candidate = presetPeriod(preset, today);
      return (
        sameDay(candidate.start, period.start) &&
        sameDay(candidate.end, period.end)
      );
    }) ?? null
  );
}

/** Interval of the net worth points, so that a period has a readable number of them. */
export function netWorthInterval({ start, end }: ReportPeriod): ReportInterval {
  const days = (end.getTime() - start.getTime()) / DAY_MS;
  if (days > 92) {
    return 'MONTH';
  }
  return days > 31 ? 'WEEK' : 'DAY';
}

function sameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}
