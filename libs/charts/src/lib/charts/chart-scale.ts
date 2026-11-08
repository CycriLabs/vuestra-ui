/**
 * Pure helpers to map data values to pixels and to compute axis ticks.
 * Internal use only.
 */

export interface Domain {
  min: number;
  max: number;
}

export interface LinearScale {
  /** Maps a data value to a pixel position. */
  scale(value: number): number;
  /** Maps a pixel position back to a data value. */
  invert(position: number): number;
}

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const MONTH = 30 * DAY;
const YEAR = 365 * DAY;

/** Upper bound for generated ticks, guards against runaway loops. */
const MAX_TICKS = 1000;

/**
 * Returns the smallest and largest finite value, or `null` if there is none.
 * Avoids `Math.min(...values)`, which overflows the stack on large arrays.
 */
export function extent(values: Iterable<number | null>): Domain | null {
  let min = Infinity;
  let max = -Infinity;
  for (const value of values) {
    if (value !== null && Number.isFinite(value)) {
      min = Math.min(min, value);
      max = Math.max(max, value);
    }
  }
  return min <= max ? { min, max } : null;
}

/** Widens an empty domain (`min === max`) by `padding` on both sides. */
export function padDegenerate(domain: Domain, padding: number): Domain {
  return domain.min === domain.max
    ? { min: domain.min - padding, max: domain.max + padding }
    : domain;
}

/** Extends the domain so that it includes zero. */
export function includeZero(domain: Domain): Domain {
  return { min: Math.min(domain.min, 0), max: Math.max(domain.max, 0) };
}

export function linearScale(
  domain: Domain,
  [rangeStart, rangeEnd]: [number, number]
): LinearScale {
  const span = domain.max - domain.min || 1;
  const range = rangeEnd - rangeStart;
  return {
    scale: value => rangeStart + ((value - domain.min) / span) * range,
    invert: position =>
      domain.min + ((position - rangeStart) / (range || 1)) * span,
  };
}

/**
 * Returns a "nice" step (1, 2 or 5 times a power of ten) that splits `span`
 * into roughly `count` parts.
 */
export function niceStep(span: number, count: number): number {
  const rawStep = span / Math.max(1, count);
  if (!(rawStep > 0) || !Number.isFinite(rawStep)) {
    return 0;
  }
  const power = 10 ** Math.floor(Math.log10(rawStep));
  const error = rawStep / power;
  const factor =
    error >= Math.sqrt(50)
      ? 10
      : error >= Math.sqrt(10)
        ? 5
        : error >= Math.sqrt(2)
          ? 2
          : 1;
  return factor * power;
}

/** Rounds away floating point noise such as `0.30000000000000004`. */
function roundToStep(value: number, step: number): number {
  const decimals = Math.max(0, -Math.floor(Math.log10(step)));
  return Number(value.toFixed(Math.min(decimals, 20)));
}

/** Extends the domain outwards to the next multiples of a nice step. */
export function niceDomain(domain: Domain, count: number): Domain {
  const step = niceStep(domain.max - domain.min, count);
  if (!step) {
    return domain;
  }
  return {
    min: roundToStep(Math.floor(domain.min / step) * step, step),
    max: roundToStep(Math.ceil(domain.max / step) * step, step),
  };
}

/** Roughly `count` evenly spaced, nicely rounded ticks within the domain. */
export function linearTicks(domain: Domain, count: number): number[] {
  const step = niceStep(domain.max - domain.min, count);
  if (!step) {
    return Number.isFinite(domain.min) ? [domain.min] : [];
  }
  const ticks: number[] = [];
  const first = Math.ceil(domain.min / step);
  const last = Math.floor(domain.max / step);
  for (let i = first; i <= last && ticks.length < MAX_TICKS; i++) {
    ticks.push(roundToStep(i * step, step));
  }
  return ticks;
}

type TimeInterval =
  | { unit: 'ms'; step: number }
  | { unit: 'day' | 'month'; step: number };

const TIME_INTERVALS: { approx: number; interval: TimeInterval }[] = [
  ...[1, 5, 15, 30].map(n => ({
    approx: n * SECOND,
    interval: { unit: 'ms', step: n * SECOND } as const,
  })),
  ...[1, 5, 15, 30].map(n => ({
    approx: n * MINUTE,
    interval: { unit: 'ms', step: n * MINUTE } as const,
  })),
  ...[1, 3, 6, 12].map(n => ({
    approx: n * HOUR,
    interval: { unit: 'ms', step: n * HOUR } as const,
  })),
  ...[1, 2, 7].map(n => ({
    approx: n * DAY,
    interval: { unit: 'day', step: n } as const,
  })),
  ...[1, 3, 6].map(n => ({
    approx: n * MONTH,
    interval: { unit: 'month', step: n } as const,
  })),
];

/**
 * Roughly `count` ticks for a domain of timestamps, aligned to calendar
 * boundaries in local time (full minutes, hours, days, months or years),
 * at least `minInterval` milliseconds apart.
 */
export function timeTicks(
  domain: Domain,
  count: number,
  minInterval = 0
): number[] {
  const span = domain.max - domain.min;
  const target = Math.max(span / Math.max(1, count), minInterval);
  if (!(span > 0) || target < SECOND) {
    return linearTicks(domain, count);
  }

  if (target > 6 * MONTH) {
    const years = Math.max(1, niceStep(span / YEAR, count));
    return monthTicks(domain, 12 * Math.round(years));
  }

  // The interval closest to the target on a logarithmic scale
  const candidates = TIME_INTERVALS.filter(
    candidate => candidate.approx >= minInterval
  );
  const { interval } = (candidates.length ? candidates : TIME_INTERVALS).reduce(
    (best, candidate) =>
      Math.abs(Math.log(candidate.approx / target)) <
      Math.abs(Math.log(best.approx / target))
        ? candidate
        : best
  );

  switch (interval.unit) {
    case 'ms':
      return fixedTicks(domain, interval.step);
    case 'day':
      return dayTicks(domain, interval.step);
    case 'month':
      return monthTicks(domain, interval.step);
  }
}

/** Ticks with a fixed distance below a day, aligned in local time. */
function fixedTicks(domain: Domain, step: number): number[] {
  // Shifting by the time zone offset aligns e.g. hourly ticks to full local
  // hours in zones with non-hour offsets. DST changes within the domain are
  // ignored, the ticks then are off by the DST shift.
  const offset = new Date(domain.min).getTimezoneOffset() * MINUTE;
  const ticks: number[] = [];
  let tick = Math.ceil((domain.min - offset) / step) * step + offset;
  for (; tick <= domain.max && ticks.length < MAX_TICKS; tick += step) {
    ticks.push(tick);
  }
  return ticks;
}

function dayTicks(domain: Domain, step: number): number[] {
  const date = new Date(domain.min);
  date.setHours(0, 0, 0, 0);
  if (date.getTime() < domain.min) {
    date.setDate(date.getDate() + 1);
  }
  const ticks: number[] = [];
  for (; date.getTime() <= domain.max && ticks.length < MAX_TICKS; ) {
    ticks.push(date.getTime());
    date.setDate(date.getDate() + step);
  }
  return ticks;
}

/** Ticks on the first day of every `step`-th month (`step` 12 = years). */
function monthTicks(domain: Domain, step: number): number[] {
  const start = new Date(domain.min);
  const monthIndex = start.getFullYear() * 12 + start.getMonth();
  let tickIndex = Math.ceil(monthIndex / step) * step;
  if (
    tickIndex === monthIndex &&
    new Date(start.getFullYear(), start.getMonth(), 1).getTime() < domain.min
  ) {
    tickIndex += step;
  }
  const ticks: number[] = [];
  for (; ticks.length < MAX_TICKS; tickIndex += step) {
    const tick = new Date(Math.floor(tickIndex / 12), tickIndex % 12, 1);
    if (tick.getTime() > domain.max) {
      break;
    }
    ticks.push(tick.getTime());
  }
  return ticks;
}

/** Padding around a single timestamp, so that the point is centred. */
export const DEGENERATE_TIME_PADDING = DAY / 2;
