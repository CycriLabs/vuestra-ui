import { ChartData } from '@vuestra/charts';
import {
  DayOfWeek,
  DeskBookingSlot,
  minutesOf,
  OccupancyDayDto,
  PresenceReportDto,
  PresenceReportEntryDto,
  WeekdayBookingsDto,
} from '@vuestra/persons/api';
import { addDays, differenceInCalendarDays, parseISO } from 'date-fns';
import { isoDate, today } from '../desk-booking/desk-booking-model';

/** Days of the default range, today included. */
export const DEFAULT_RANGE_DAYS = 28;
/** Longest ranges the backend accepts. */
export const MAX_OCCUPANCY_DAYS = 366;
export const MAX_PRESENCE_DAYS = 93;

/** Colors of the floor plans in the charts, by their order. */
export const FLOOR_PLAN_COLORS = [
  '#2563eb',
  '#16a34a',
  '#ea580c',
  '#a21caf',
  '#0891b2',
  '#ca8a04',
  '#dc2626',
  '#4f46e5',
];

/** The last four weeks up to today, by default. */
export function defaultRange(): { from: string; to: string } {
  const to = today();
  return { from: isoDate(addDays(parseISO(to), 1 - DEFAULT_RANGE_DAYS)), to };
}

/** Days of the inclusive range; 0 for reversed or invalid ranges. */
export function rangeDays(from: string, to: string): number {
  const days = differenceInCalendarDays(parseISO(to), parseISO(from)) + 1;
  return Number.isFinite(days) ? Math.max(0, days) : 0;
}

/** The ISO dates of the inclusive range. */
export function datesOf(from: string, to: string): string[] {
  const start = parseISO(from);
  return Array.from({ length: rangeDays(from, to) }, (_, index) =>
    isoDate(addDays(start, index))
  );
}

/** Booked against bookable slots in percent; null without bookable slots. */
export function occupancy(
  bookedSlots: number,
  bookableSlots: number
): number | null {
  return bookableSlots > 0 ? (100 * bookedSlots) / bookableSlots : null;
}

/** A floor plan with its booked and bookable slots over the range. */
export interface FloorPlanOccupancy {
  floorPlanId: string;
  name: string;
  color: string;
  bookedSlots: number;
  bookableSlots: number;
  /** Percent, null without bookable slots. */
  occupancy: number | null;
}

/** The floor plans of the days, in their order, with their totals. */
export function floorPlanOccupancy(
  days: OccupancyDayDto[]
): FloorPlanOccupancy[] {
  const plans = new Map<string, FloorPlanOccupancy>();
  for (const day of days) {
    const plan =
      plans.get(day.floorPlanId) ??
      ({
        floorPlanId: day.floorPlanId,
        name: day.floorPlanName,
        color: FLOOR_PLAN_COLORS[plans.size % FLOOR_PLAN_COLORS.length],
        bookedSlots: 0,
        bookableSlots: 0,
        occupancy: null,
      } satisfies FloorPlanOccupancy);
    plan.bookedSlots += day.bookedSlots;
    plan.bookableSlots += day.bookableSlots;
    plans.set(day.floorPlanId, plan);
  }
  return [...plans.values()].map(plan => ({
    ...plan,
    occupancy: occupancy(plan.bookedSlots, plan.bookableSlots),
  }));
}

/** Booked against bookable slots of all days in percent. */
export function totalOccupancy(days: OccupancyDayDto[]): number | null {
  return occupancy(
    days.reduce((sum, day) => sum + day.bookedSlots, 0),
    days.reduce((sum, day) => sum + day.bookableSlots, 0)
  );
}

/**
 * One line per floor plan with its occupancy per day in percent; days
 * without bookable slots, e.g. weekends, interrupt the line.
 */
export function occupancySeries(
  days: OccupancyDayDto[],
  plans: FloorPlanOccupancy[]
): ChartData[] {
  return plans.map(plan => ({
    color: plan.color,
    label: plan.name,
    data: days
      .filter(day => day.floorPlanId === plan.floorPlanId)
      .map(day => ({
        x: parseISO(day.date).getTime(),
        y: occupancy(day.bookedSlots, day.bookableSlots),
      })),
  }));
}

/** Meeting rooms count quarter hours as slots. */
export const ROOM_SLOTS_PER_HOUR = 4;

/** Booked hours of rooms from their booked quarter hours. */
export function hoursOf(quarterHours: number): number {
  return quarterHours / ROOM_SLOTS_PER_HOUR;
}

/**
 * Booked slots per day of the week as one series of bars, Monday first; in
 * hours with `rooms`.
 */
export function weekdaySeries(
  weekdays: WeekdayBookingsDto[],
  label: string,
  rooms = false
): ChartData[] {
  return [
    {
      label,
      color: FLOOR_PLAN_COLORS[0],
      data: weekdays.map((weekday, index) => ({
        x: index,
        y: rooms ? hoursOf(weekday.bookedSlots) : weekday.bookedSlots,
      })),
    },
  ];
}

/** Weekdays without bookable slots, e.g. weekends, have no data. */
export function unavailableWeekday(weekday: WeekdayBookingsDto): boolean {
  return weekday.bookableSlots === 0;
}

export type WeekdayLabel = (weekday: DayOfWeek) => string;

/** A row of the presence report: a person and their bookings per date. */
export interface PresenceRow {
  personId: string;
  name: string;
  /** Booked half days in the range; a full day counts twice. */
  slots: number;
  /** Booked hours of meeting rooms in the range. */
  hours: number;
  byDate: Map<string, PresenceReportEntryDto[]>;
}

const SLOT_WEIGHT: Record<DeskBookingSlot, number> = {
  FULL_DAY: 2,
  MORNING: 1,
  AFTERNOON: 1,
};

/** The persons of the report, as ordered by the backend, with their bookings per date. */
export function presenceRows(
  report: PresenceReportDto,
  nameOf: (person: PresenceReportDto['persons'][number]['person']) => string
): PresenceRow[] {
  return report.persons.map(({ person, entries }) => {
    const byDate = new Map<string, PresenceReportEntryDto[]>();
    for (const entry of entries) {
      byDate.set(entry.date, [...(byDate.get(entry.date) ?? []), entry]);
    }
    return {
      personId: person.id,
      name: nameOf(person),
      slots: entries.reduce((sum, entry) => sum + SLOT_WEIGHT[entry.slot], 0),
      hours: entries.reduce((sum, entry) => sum + entryMinutes(entry), 0) / 60,
      byDate,
    };
  });
}

/** Minutes of a meeting room booking; 0 for desks and parking spaces. */
function entryMinutes(entry: PresenceReportEntryDto): number {
  return entry.startTime && entry.endTime
    ? minutesOf(entry.endTime) - minutesOf(entry.startTime)
    : 0;
}
