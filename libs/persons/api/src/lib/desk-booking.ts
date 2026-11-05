import { CollectionRequestDto } from '@vuestra/backend/api';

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

/** Books a desk for the current person. */
export interface CreateDeskBookingDto {
  deskId: string;
  date: string;
  slot: DeskBookingSlot;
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
  bookings: DeskAvailabilityBookingDto[];
}

/** The desks of a floor plan with their bookings on a date. */
export interface FloorPlanAvailabilityDto {
  date: string;
  /** How many days ahead of today desks can be booked. */
  bookingWindowDays: number;
  desks: DeskAvailabilityDto[];
}

/** Codes of rejected bookings (400 `VALIDATION_ERROR`, one detail per violated rule). */
export type DeskBookingErrorCode =
  | 'DESK_BOOKING_NOT_EMPLOYED'
  | 'DESK_ALREADY_BOOKED'
  | 'PERSON_ALREADY_BOOKED'
  | 'DESK_INACTIVE'
  | 'DATE_IN_PAST'
  | 'OUTSIDE_BOOKING_WINDOW';
