import { AgentSessionDto } from '@vuestra/agent-sessions/api';

const SECOND = 1_000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/**
 * The time between start and end in its two largest units, e.g. `2 h 30 min`;
 * `null` without an end. The unit symbols are the same in all languages.
 */
export function sessionDuration({
  startTime,
  endTime,
}: Pick<AgentSessionDto, 'startTime' | 'endTime'>): string | null {
  if (!endTime) {
    return null;
  }
  const millis = Date.parse(endTime) - Date.parse(startTime);
  if (!(millis >= 0)) {
    return null;
  }
  const parts: [number, string][] = [
    [Math.floor(millis / DAY), 'd'],
    [Math.floor((millis % DAY) / HOUR), 'h'],
    [Math.floor((millis % HOUR) / MINUTE), 'min'],
    [Math.floor((millis % MINUTE) / SECOND), 's'],
  ];
  const first = parts.findIndex(([value]) => value > 0);
  return first < 0
    ? '0 s'
    : parts
        .slice(first, first + 2)
        .filter(([value]) => value > 0)
        .map(([value, unit]) => `${value} ${unit}`)
        .join(' ');
}
