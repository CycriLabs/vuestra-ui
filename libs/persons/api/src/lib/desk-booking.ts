import { CollectionRequestDto } from '@vuestra/backend/api';
import { PropertyFilters, PropertyValues } from '@vuestra/properties/api';
import { DayOfWeek, DeskType, FloorPlanClosureDto } from './floor-plan';

/** Part of the day a desk is booked for; a full day overlaps the morning and the afternoon. */
export type DeskBookingSlot = 'FULL_DAY' | 'MORNING' | 'AFTERNOON';

export const DeskBookingSlotMapping: Record<DeskBookingSlot, string> = {
  ['FULL_DAY']: 'deskBookingSlot.fullDay',
  ['MORNING']: 'deskBookingSlot.morning',
  ['AFTERNOON']: 'deskBookingSlot.afternoon',
};

/** Upcoming bookings are today or later, completed ones before today. */
export type DeskBookingStatus = 'UPCOMING' | 'COMPLETED';

/** The person a desk is booked by. */
export interface BookingPersonDto {
  id: string;
  firstName: string;
  lastName?: string | null;
}

/**
 * Booking of a desk, with the floor plan and desk it belongs to. Dates are ISO dates, times
 * `HH:mm:ss`. Meeting room bookings have a time range, a title and attendees; their slot is the
 * half day the range lies in, or the full day.
 */
export interface DeskBookingDto {
  id: string;
  organizationId: string;
  organizationName?: string | null;
  floorPlanId: string;
  floorPlanName: string;
  floorId: string;
  deskId: string;
  deskNumber: string;
  deskType: DeskType;
  date: string;
  slot: DeskBookingSlot;
  startTime?: string | null;
  endTime?: string | null;
  title?: string | null;
  /** The invited attendees of a meeting room booking, by name. */
  attendees?: BookingPersonDto[];
  /** In the own bookings: whether the person attends the booking of someone else. */
  attending?: boolean;
  person: BookingPersonDto;
  /** Who made the booking: the person themselves, or an admin booking on their behalf. */
  createdBy?: BookingPersonDto | null;
  /** The series the booking is an occurrence of, if any. */
  seriesId?: string | null;
  /** Revision of the booking, incremented on every change. */
  sequence?: number;
  creator?: string;
  created?: string;
  updated?: string;
}

/**
 * Filter and paging of the own bookings. Without `status`, `from` and `to`, the bookings of today
 * and later are returned; upcoming ones oldest first, completed ones newest first.
 */
export interface MyDeskBookingsRequestParamDto extends CollectionRequestDto {
  /** ISO date, inclusive. */
  from?: string;
  /** ISO date, inclusive. */
  to?: string;
  status?: DeskBookingStatus;
  /** Organization IDs. */
  organization?: string[];
  slot?: DeskBookingSlot[];
  /** Desk types; all if missing. */
  type?: DeskType[];
  /** Case-insensitive search in the desk number and the floor plan name. */
  search?: string;
}

/**
 * Filter and paging of the bookings of an organization, for its admins and owners. The search
 * also matches the name of the booking person.
 */
export interface OrganizationDeskBookingsRequestParamDto extends Omit<
  MyDeskBookingsRequestParamDto,
  'organization'
> {
  /** Floor plan IDs. */
  floorPlan?: string[];
  /** Desk IDs. */
  desk?: string[];
  /** Person IDs. */
  person?: string[];
}

/** The longest title of a meeting room booking. */
export const ROOM_BOOKING_TITLE_MAX_LENGTH = 200;

/** Meeting rooms are booked in steps of this many minutes. */
export const ROOM_BOOKING_STEP_MINUTES = 15;

/**
 * Books a desk for the current person, or, for admins and owners, for the employee `personId`.
 * Bookings for others are not limited by the booking window and the upcoming-booking limit.
 * Desks and parking spaces are booked for a slot; meeting rooms for a time range (`HH:mm`, in
 * steps of 15 minutes) with a title and optionally attendees, who must be employees.
 */
export interface CreateDeskBookingDto {
  deskId: string;
  date: string;
  slot?: DeskBookingSlot;
  startTime?: string;
  endTime?: string;
  title?: string;
  attendeeIds?: string[];
  personId?: string;
}

export interface DeskAvailabilityBookingDto {
  id: string;
  slot: DeskBookingSlot;
  /** The time range of a meeting room booking. */
  startTime?: string | null;
  endTime?: string | null;
  /** Whether the current person booked it. */
  mine: boolean;
  /** Whether the current person is invited to the meeting room booking. */
  attending?: boolean;
  /** The title of a meeting room booking, for its booker, attendees and admins. */
  title?: string | null;
  /** The attendees of a meeting room booking, shown like the title. */
  attendees?: BookingPersonDto[];
  /** Missing for bookings of others when the organization hides booker names. */
  person?: BookingPersonDto | null;
}

export interface DeskAvailabilityDto {
  deskId: string;
  markerId: string;
  number: string;
  type: DeskType;
  /** How many people a meeting room holds. */
  capacity?: number | null;
  active: boolean;
  /** Not bookable for the person the availability was read for (team restrictions). */
  restricted?: boolean;
  /** Values of the organization's desk properties, by key. */
  properties?: PropertyValues;
  bookings: DeskAvailabilityBookingDto[];
}

/** Desks of a floor plan that can be booked at the same time in a slot. */
export interface SlotCapacityDto {
  slot: DeskBookingSlot;
  /** Bookable desks per half day: the capped share of the active desks. */
  capacity: number;
  /** Desks taken; a full day counts its more booked half. */
  booked: number;
  free: number;
}

/**
 * The desks of a floor plan with their bookings on a date, and the booking policies of the floor
 * plan and its organization.
 */
export interface FloorPlanAvailabilityDto {
  date: string;
  /** How many days ahead of today desks can be booked. */
  bookingWindowDays: number;
  /** Weekdays on which desks of the floor plan can be booked. */
  bookableWeekdays: DayOfWeek[];
  /** Closures of the floor plan ending today or later. */
  closures: FloorPlanClosureDto[];
  capacity: SlotCapacityDto[];
  /** How many upcoming bookings a person may have in the organization; 0 is unlimited. */
  maxUpcomingBookings: number;
  /** Upcoming bookings of the current person in the organization. */
  upcomingBookings: number;
  /** Days before the booking date until which a booking can be cancelled; 0 is off. */
  cancellationCutoffDays: number;
  /** Opening hours (`HH:mm:ss`) within which meeting rooms can be booked. */
  opensAt: string;
  closesAt: string;
  /** The longest meeting room booking in minutes. */
  roomMaxDurationMinutes: number;
  /** The desks of the requested type. */
  desks: DeskAvailabilityDto[];
}

/** Codes of rejected bookings (400 `VALIDATION_ERROR`, one detail per violated rule). */
export type DeskBookingErrorCode =
  | 'DESK_BOOKING_NOT_EMPLOYED'
  | 'DESK_ALREADY_BOOKED'
  | 'PERSON_ALREADY_BOOKED'
  | 'DESK_INACTIVE'
  | 'DATE_IN_PAST'
  | 'OUTSIDE_BOOKING_WINDOW'
  | 'WEEKDAY_NOT_BOOKABLE'
  | 'FLOOR_PLAN_CLOSED'
  | 'CAPACITY_REACHED'
  | 'MAX_UPCOMING_BOOKINGS_REACHED'
  | 'CANCELLATION_CUTOFF_PASSED'
  | 'DESK_RESTRICTED'
  | 'DESK_BOOKING_NOT_UPCOMING'
  | 'RECURRING_BOOKINGS_DISABLED'
  | 'SERIES_END_BEFORE_START'
  | 'SERIES_OUTSIDE_HORIZON'
  | 'SERIES_WEEKDAYS_REQUIRED'
  | 'SERIES_HAS_NO_VALID_OCCURRENCE'
  | 'COLLEAGUE_SELF'
  | 'ANALYTICS_RANGE_INVALID'
  | 'PRESENCE_REPORT_DISABLED'
  | 'DESK_TYPE_MISMATCH'
  | 'DESK_BOOKING_SLOT_REQUIRED'
  | 'TIME_RANGE_NOT_SUPPORTED'
  | 'ROOM_TIME_REQUIRED'
  | 'ROOM_TIME_INVALID'
  | 'ROOM_TIME_IN_PAST'
  | 'OUTSIDE_OPENING_HOURS'
  | 'ROOM_MAX_DURATION_EXCEEDED'
  | 'ROOM_ALREADY_BOOKED'
  | 'ROOM_CAPACITY_EXCEEDED'
  | 'ROOM_TITLE_REQUIRED'
  | 'ATTENDEE_NOT_EMPLOYED'
  | 'ROOM_SERIES_NOT_SUPPORTED';

/** A desk that is free on a date and slot, with its floor plan and floor. */
export interface FreeDeskDto {
  floorPlanId: string;
  floorPlanName: string;
  building: string;
  floorId: string;
  floorName?: string | null;
  deskId: string;
  markerId: string;
  number: string;
  type: DeskType;
  capacity?: number | null;
  description?: string | null;
  properties?: PropertyValues;
}

/**
 * Search for free desks across the floor plans of an organization. Desks that
 * are inactive, booked in an overlapping slot or restricted for the person are
 * left out, as are floor plans that are hidden, closed, not bookable on the
 * weekday or at capacity.
 */
export interface FreeDesksRequestDto {
  /** ISO date within the booking window. */
  date: string;
  /** Required for desks and parking spaces. */
  slot?: DeskBookingSlot;
  /** Desks if missing. */
  type?: DeskType;
  /** The time range (`HH:mm`) meeting rooms must be free in, within the opening hours. */
  startTime?: string;
  endTime?: string;
  /** The minimal capacity of meeting rooms. */
  minCapacity?: number;
  /** Search for another employee; admins and owners only. */
  personId?: string;
  /** Property filters, sent as `prop.<key>` parameters. */
  filters?: PropertyFilters;
}

/** Repeats a series every N days, or every N weeks on selected weekdays. */
export type DeskBookingFrequency = 'DAILY' | 'WEEKLY';

export const DeskBookingFrequencyMapping: Record<DeskBookingFrequency, string> =
  {
    ['DAILY']: 'deskBookingFrequency.daily',
    ['WEEKLY']: 'deskBookingFrequency.weekly',
  };

/**
 * A recurring booking of a desk for the same slot, from the start to the end date (ISO dates,
 * inclusive). Weeks start on Monday and are counted from the week of the start date.
 */
export interface DeskBookingRecurrenceDto {
  deskId: string;
  slot: DeskBookingSlot;
  startDate: string;
  endDate: string;
  frequency: DeskBookingFrequency;
  /** Every how many days or weeks, 1 to 52. */
  interval: number;
  /** The weekdays of a weekly series. */
  weekdays?: DayOfWeek[];
  /** Book for another employee; admins and owners only. */
  personId?: string;
}

/** Creates a series; only the occurrences without violations are booked. */
export type CreateDeskBookingSeriesDto = DeskBookingRecurrenceDto;

/** A violated booking rule of an occurrence. */
export interface DeskBookingViolationDto {
  errorCode: DeskBookingErrorCode | string;
  message?: string | null;
}

/** A date of a series and the booking rules it violates; without violations it can be booked. */
export interface DeskBookingOccurrenceDto {
  date: string;
  violations: DeskBookingViolationDto[];
}

/**
 * A recurring booking of a desk. Its occurrences are regular desk bookings; dates of the
 * recurrence without an occurrence were skipped, cancelled or moved.
 */
export interface DeskBookingSeriesDto {
  id: string;
  organizationId: string;
  floorPlanId: string;
  floorPlanName: string;
  deskId: string;
  deskNumber: string;
  deskType: DeskType;
  slot: DeskBookingSlot;
  startDate: string;
  endDate: string;
  frequency: DeskBookingFrequency;
  interval: number;
  weekdays?: DayOfWeek[] | null;
  person: BookingPersonDto;
  createdBy?: BookingPersonDto | null;
  sequence: number;
  /** The upcoming occurrences, ordered by date. */
  occurrences: DeskBookingDto[];
  /** The dates that could not be booked, only in the result of creating a series. */
  skipped?: DeskBookingOccurrenceDto[] | null;
}

/**
 * Moves a booking to another desk of the same type, date or slot; the person stays the same.
 * Meeting room bookings change their time range, title and attendees instead of the slot.
 */
export interface UpdateDeskBookingDto {
  deskId: string;
  date: string;
  slot?: DeskBookingSlot;
  startTime?: string;
  endTime?: string;
  title?: string;
  attendeeIds?: string[];
}

/** A booking before and after a change. */
export interface DeskBookingChangeDto {
  before: DeskBookingDto;
  after: DeskBookingDto;
}
