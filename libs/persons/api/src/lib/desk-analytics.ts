import { DayOfWeek, DeskType } from './floor-plan';
import { BookingPersonDto, DeskBookingSlot } from './desk-booking';

/** Date range (inclusive, ISO dates), optionally one floor plan, and the desk type. */
export interface DeskAnalyticsRequestDto {
  from: string;
  to: string;
  floorPlan?: string | null;
  /** Desks if missing. */
  type?: DeskType;
}

/**
 * Booked against bookable desk slots of a floor plan on a day: a half day is one slot, a full
 * day two. Bookable are two slots per active desk on bookable weekdays outside closures. Meeting
 * rooms count quarter hours within the opening hours instead.
 */
export interface OccupancyDayDto {
  date: string;
  floorPlanId: string;
  floorPlanName: string;
  bookedSlots: number;
  bookableSlots: number;
}

export interface WeekdayBookingsDto {
  weekday: DayOfWeek;
  bookedSlots: number;
  bookableSlots: number;
}

/** Occupancy of the floor plans of an organization over a date range. */
export interface OccupancyDto {
  from: string;
  to: string;
  /** Bookings of today, independent of the range. */
  bookingsToday: number;
  /** Bookings from Monday to Sunday of the current week, independent of the range. */
  bookingsThisWeek: number;
  /** Per day and floor plan, by date and floor plan name. */
  days: OccupancyDayDto[];
  /** Per day of the week, Monday first. */
  weekdays: WeekdayBookingsDto[];
}

export interface PresenceReportEntryDto {
  date: string;
  slot: DeskBookingSlot;
  /** The time range (`HH:mm:ss`) of meeting room bookings. */
  startTime?: string | null;
  endTime?: string | null;
  floorPlanName: string;
  deskNumber: string;
}

export interface PresenceReportPersonDto {
  person: BookingPersonDto;
  /** By date and slot. */
  entries: PresenceReportEntryDto[];
}

/** Who booked a desk on which days of a date range, by name. */
export interface PresenceReportDto {
  from: string;
  to: string;
  persons: PresenceReportPersonDto[];
}
