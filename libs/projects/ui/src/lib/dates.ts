/** `yyyy-MM-dd` of the local calendar day of `date`. */
export function localIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

/**
 * Parses a date or timestamp. A plain `yyyy-MM-dd` is read as local day, not
 * as midnight UTC, so it doesn't move to the day before west of UTC.
 */
export function parseDate(value: string | Date): Date {
  if (value instanceof Date) {
    return value;
  }
  const plain = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return plain
    ? new Date(Number(plain[1]), Number(plain[2]) - 1, Number(plain[3]))
    : new Date(value);
}

/** Whether `value` is today or yesterday, by local calendar day. */
export function relativeDay(
  value: string | Date,
  now: Date = new Date()
): 'today' | 'yesterday' | null {
  const day = localIsoDate(parseDate(value));
  if (day === localIsoDate(now)) {
    return 'today';
  }
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  return day === localIsoDate(yesterday) ? 'yesterday' : null;
}
