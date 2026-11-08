import {
  DeskAvailabilityBookingDto,
  DeskAvailabilityDto,
  minutesOf,
  ROOM_BOOKING_STEP_MINUTES,
  timeOf,
  toHourMinute,
} from '@vuestra/persons/api';

/** How long a meeting is when a free hour of the timeline is picked. */
export const DEFAULT_MEETING_MINUTES = 60;

/** A booked range of a room, positioned in percent of the opening hours. */
export interface TimelineBooking {
  booking: DeskAvailabilityBookingDto;
  startTime: string;
  endTime: string;
  left: number;
  width: number;
}

/** A free hour of a room to pick, positioned like the bookings. */
export interface TimelineCell {
  /** The first free time of the hour, `HH:mm`. */
  startTime: string;
  left: number;
  width: number;
}

/** A room of the timeline with its bookings and free hours. */
export interface TimelineRow {
  room: DeskAvailabilityDto;
  bookings: TimelineBooking[];
  cells: TimelineCell[];
}

/** An hour mark of the timeline header. */
export interface TimelineTick {
  time: string;
  left: number;
}

/** A time range of a meeting, `HH:mm`. */
export interface TimeRange {
  startTime: string;
  endTime: string;
}

/** Whether the half-open ranges `[aStart, aEnd)` and `[bStart, bEnd)` overlap. */
export function rangesOverlap(
  aStart: string,
  aEnd: string,
  bStart: string,
  bEnd: string
): boolean {
  return (
    minutesOf(aStart) < minutesOf(bEnd) && minutesOf(bStart) < minutesOf(aEnd)
  );
}

/** The bookings of the room with a time range, by start. */
function rangedBookings(room: DeskAvailabilityDto) {
  return room.bookings
    .filter(booking => booking.startTime && booking.endTime)
    .map(booking => ({
      booking,
      startTime: toHourMinute(booking.startTime),
      endTime: toHourMinute(booking.endTime),
    }))
    .sort((a, b) => minutesOf(a.startTime) - minutesOf(b.startTime));
}

/** Whether the range is free in the room, apart from the booking `ignoredId`. */
export function isRangeFree(
  room: DeskAvailabilityDto,
  range: TimeRange,
  ignoredId?: string | null
): boolean {
  return rangedBookings(room).every(
    ({ booking, startTime, endTime }) =>
      booking.id === ignoredId ||
      !rangesOverlap(range.startTime, range.endTime, startTime, endTime)
  );
}

/**
 * The rooms of the availability by number with their bookings and free hours
 * within the opening hours (`HH:mm` or `HH:mm:ss`). Inactive and restricted
 * rooms have no free hours.
 */
export function timelineRows(
  rooms: readonly DeskAvailabilityDto[],
  opensAt: string,
  closesAt: string
): TimelineRow[] {
  const from = minutesOf(opensAt);
  const total = Math.max(1, minutesOf(closesAt) - from);
  const percent = (minutes: number) => ((minutes - from) / total) * 100;
  return [...rooms]
    .sort((a, b) =>
      a.number.localeCompare(b.number, undefined, { numeric: true })
    )
    .map(room => {
      const bookings = rangedBookings(room).map(entry => ({
        ...entry,
        left: percent(minutesOf(entry.startTime)),
        width:
          percent(minutesOf(entry.endTime)) -
          percent(minutesOf(entry.startTime)),
      }));
      const bookable = room.active && !room.restricted;
      return {
        room,
        bookings,
        cells: bookable ? freeCells(room, from, from + total, percent) : [],
      };
    });
}

/** The hours of the opening hours with a free step, each from its first one. */
function freeCells(
  room: DeskAvailabilityDto,
  from: number,
  to: number,
  percent: (minutes: number) => number
): TimelineCell[] {
  const cells: TimelineCell[] = [];
  for (let hour = from; hour < to; hour += 60) {
    const end = Math.min(hour + 60, to);
    for (let start = hour; start < end; start += ROOM_BOOKING_STEP_MINUTES) {
      const range = {
        startTime: timeOf(start),
        endTime: timeOf(start + ROOM_BOOKING_STEP_MINUTES),
      };
      if (isRangeFree(room, range)) {
        cells.push({
          startTime: range.startTime,
          left: percent(hour),
          width: percent(end) - percent(hour),
        });
        break;
      }
    }
  }
  return cells;
}

/** The full hours within the opening hours, for the header. */
export function timelineTicks(
  opensAt: string,
  closesAt: string
): TimelineTick[] {
  const from = minutesOf(opensAt);
  const to = minutesOf(closesAt);
  const total = Math.max(1, to - from);
  const ticks: TimelineTick[] = [];
  for (let minutes = Math.ceil(from / 60) * 60; minutes < to; minutes += 60) {
    ticks.push({
      time: timeOf(minutes),
      left: ((minutes - from) / total) * 100,
    });
  }
  return ticks;
}

/**
 * The meeting to propose when a free time of the room is picked: from the
 * time for an hour, shortened to the next booking, the closing time and the
 * longest duration.
 */
export function proposedRange(
  room: DeskAvailabilityDto,
  startTime: string,
  closesAt: string,
  maxMinutes: number
): TimeRange {
  const start = minutesOf(startTime);
  const nextBooking = rangedBookings(room)
    .map(entry => minutesOf(entry.startTime))
    .filter(minutes => minutes > start);
  const end = Math.min(
    start + Math.min(DEFAULT_MEETING_MINUTES, maxMinutes),
    minutesOf(closesAt),
    ...nextBooking
  );
  return {
    startTime: timeOf(start),
    endTime: timeOf(Math.max(end, start + ROOM_BOOKING_STEP_MINUTES)),
  };
}

/** E.g. "09:00–10:30". */
export function rangeLabel(
  startTime: string | null | undefined,
  endTime: string | null | undefined
): string {
  return `${toHourMinute(startTime)}–${toHourMinute(endTime)}`;
}

/** Why a time range cannot be booked in the dialog, checked before saving. */
export type RangeProblem = 'order' | 'duration' | 'overlap';

/**
 * The first problem of the range: it must end after it starts, not exceed the
 * longest duration and, on the day shown, not overlap other bookings of the
 * room (`room` is left out for other days).
 */
export function rangeProblem(
  range: TimeRange,
  maxMinutes: number,
  room?: DeskAvailabilityDto | null,
  ignoredId?: string | null
): RangeProblem | null {
  const minutes = minutesOf(range.endTime) - minutesOf(range.startTime);
  if (minutes <= 0) return 'order';
  if (minutes > maxMinutes) return 'duration';
  if (room && !isRangeFree(room, range, ignoredId)) return 'overlap';
  return null;
}

/** Whether the booker and the attendees exceed the seats of the room. */
export function exceedsCapacity(
  attendees: number,
  capacity: number | null | undefined
): boolean {
  return !!capacity && attendees + 1 > capacity;
}
