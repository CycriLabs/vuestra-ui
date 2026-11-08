import { ROOM_BOOKING_STEP_MINUTES } from './desk-booking';

/** Times of day are `HH:mm` in forms; the backend answers `HH:mm:ss`. */
export function toHourMinute(time: string | null | undefined): string {
  return time ? time.slice(0, 5) : '';
}

/** Minutes since midnight of an `HH:mm` or `HH:mm:ss` time. */
export function minutesOf(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

/** The `HH:mm` time of minutes since midnight. */
export function timeOf(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  return `${String(hours).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

/**
 * The times from `from` to `to` (inclusive, `HH:mm`) in steps of the minutes,
 * e.g. the start times of a meeting room within the opening hours.
 */
export function timeOptions(
  from = '00:00',
  to = '23:45',
  step = ROOM_BOOKING_STEP_MINUTES
): string[] {
  const options: string[] = [];
  for (
    let minutes = minutesOf(from);
    minutes <= minutesOf(to);
    minutes += step
  ) {
    options.push(timeOf(minutes));
  }
  return options;
}
