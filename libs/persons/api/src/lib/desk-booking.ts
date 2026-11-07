import { CollectionRequestDto } from '@vuestra/backend/api';
import { PropertyFilters, PropertyValues } from '@vuestra/properties/api';
import { DayOfWeek, FloorPlanClosureDto } from './floor-plan';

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

/** Booking of a desk, with the floor plan and desk it belongs to. Dates are ISO dates. */
export interface DeskBookingDto {
  id: string;
  organizationId: string;
  floorPlanId: string;
  floorPlanName: string;
  floorId: string;
  deskId: string;
  deskNumber: string;
  date: string;
  slot: DeskBookingSlot;
  person: BookingPersonDto;
  /** Who made the booking: the person themselves, or an admin booking on their behalf. */
  createdBy?: BookingPersonDto | null;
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

/**
 * Books a desk for the current person, or, for admins and owners, for the employee `personId`.
 * Bookings for others are not limited by the booking window and the upcoming-booking limit.
 */
export interface CreateDeskBookingDto {
  deskId: string;
  date: string;
  slot: DeskBookingSlot;
  personId?: string;
}

export interface DeskAvailabilityBookingDto {
  id: string;
  slot: DeskBookingSlot;
  /** Whether the current person booked it. */
  mine: boolean;
  person: BookingPersonDto;
}

export interface DeskAvailabilityDto {
  deskId: string;
  markerId: string;
  number: string;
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
  | 'DESK_RESTRICTED';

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
  slot: DeskBookingSlot;
  /** Search for another employee; admins and owners only. */
  personId?: string;
  /** Property filters, sent as `prop.<key>` parameters. */
  filters?: PropertyFilters;
}
