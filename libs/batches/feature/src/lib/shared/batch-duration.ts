import { Pipe, PipeTransform } from '@angular/core';

const SECOND = 1_000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/**
 * A duration in its two largest units, e.g. `850 ms`, `12 s`, `1 min 5 s`,
 * `1 h 2 min` or `2 d 3 h`; units that are zero are left out. The unit
 * symbols are the same in all supported languages. Empty for `null`.
 */
export function formatBatchDuration(millis: number | null | undefined): string {
  if (millis === null || millis === undefined || millis < 0) {
    return '';
  }
  if (millis < SECOND) {
    return `${Math.round(millis)} ms`;
  }
  const parts: [number, string][] = [
    [Math.floor(millis / DAY), 'd'],
    [Math.floor((millis % DAY) / HOUR), 'h'],
    [Math.floor((millis % HOUR) / MINUTE), 'min'],
    [Math.floor((millis % MINUTE) / SECOND), 's'],
  ];
  const first = parts.findIndex(([value]) => value > 0);
  return parts
    .slice(first, first + 2)
    .filter(([value]) => value > 0)
    .map(([value, unit]) => `${value} ${unit}`)
    .join(' ');
}

/** Formats a duration in milliseconds, see {@link formatBatchDuration}. */
@Pipe({ name: 'batchDuration' })
export class BatchDurationPipe implements PipeTransform {
  transform(millis: number | null | undefined): string {
    return formatBatchDuration(millis);
  }
}
