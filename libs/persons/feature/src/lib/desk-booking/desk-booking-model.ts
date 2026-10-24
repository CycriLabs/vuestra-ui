import { FloorMarker, FloorPlan } from '@eam-js/components/floor-editor';
import {
  BookingPersonDto,
  DeskAvailabilityBookingDto,
  DeskAvailabilityDto,
  DeskBookingErrorCode,
  DeskBookingSlot,
  FloorPlanAvailabilityDto,
  readDeskMarker,
} from '@eam-js/persons/api';
import { ApiError } from '@eam-js/core/http';
import { addDays, format, parseISO, startOfDay } from 'date-fns';

export const DESK_BOOKING_SLOTS: DeskBookingSlot[] = [
  'FULL_DAY',
  'MORNING',
  'AFTERNOON',
];

/** How a desk is shown for the selected slot. */
export type DeskState = 'free' | 'partly' | 'booked' | 'mine' | 'inactive';

export const DESK_STATE_COLORS: Record<DeskState, string> = {
  free: '#16a34a',
  partly: '#16a34a',
  booked: '#dc2626',
  // distinct from the red of booked desks, whatever the theme's primary color
  mine: '#2563eb',
  inactive: '#9ca3af',
};

/** Color of the badge of partly booked desks. */
export const PARTLY_BOOKED_BADGE_COLOR = '#f59e0b';

/** A full day overlaps the morning and the afternoon. */
export function slotsOverlap(a: DeskBookingSlot, b: DeskBookingSlot): boolean {
  return a === b || a === 'FULL_DAY' || b === 'FULL_DAY';
}

/** The half days a slot consists of. */
function halfDays(slot: DeskBookingSlot): DeskBookingSlot[] {
  return slot === 'FULL_DAY' ? ['MORNING', 'AFTERNOON'] : [slot];
}

/**
 * The state of a desk for the slot, from its bookings on the day: booked when
 * no half day of the slot is free, partly booked when it has bookings but a
 * half day of the slot (or the other half day) is still free.
 */
export function deskState(
  desk: DeskAvailabilityDto,
  slot: DeskBookingSlot
): DeskState {
  if (!desk.active) return 'inactive';
  const overlapping = desk.bookings.filter(booking =>
    slotsOverlap(booking.slot, slot)
  );
  if (overlapping.some(booking => booking.mine)) return 'mine';
  const booked = halfDays(slot).every(half =>
    overlapping.some(booking => slotsOverlap(booking.slot, half))
  );
  if (booked) return 'booked';
  return desk.bookings.length ? 'partly' : 'free';
}

/** The slots the desk can still be booked for on the day. */
export function freeSlots(desk: DeskAvailabilityDto): DeskBookingSlot[] {
  if (!desk.active) return [];
  return DESK_BOOKING_SLOTS.filter(
    slot => !desk.bookings.some(booking => slotsOverlap(booking.slot, slot))
  );
}

/** The full name of a person who booked a desk. */
export function personName(person: BookingPersonDto): string {
  return [person.firstName, person.lastName].filter(Boolean).join(' ');
}

/** The bookings of a desk in slot order: full day, morning, afternoon. */
export function sortedBookings(
  desk: DeskAvailabilityDto
): DeskAvailabilityBookingDto[] {
  return [...desk.bookings].sort(
    (a, b) =>
      DESK_BOOKING_SLOTS.indexOf(a.slot) - DESK_BOOKING_SLOTS.indexOf(b.slot)
  );
}

/**
 * The layout for `vx-floor-viewer`: desks are colored by their state for the
 * slot, inactive desks disabled, partly booked desks get a badge; markers that
 * are no desks are left out of the selection. `titleOf` names a desk in its
 * state for tooltips and screen readers.
 */
export function bookingPlan(
  layout: FloorPlan,
  availability: FloorPlanAvailabilityDto | undefined,
  slot: DeskBookingSlot,
  titleOf: (number: string, state: DeskState) => string
): FloorPlan {
  const desks = new Map(
    (availability?.desks ?? []).map(desk => [desk.markerId, desk])
  );
  return {
    ...layout,
    floors: layout.floors.map(floor => ({
      ...floor,
      markers: floor.markers.map(marker =>
        bookingMarker(marker, desks.get(marker.id), slot, titleOf)
      ),
    })),
  };
}

function bookingMarker(
  marker: FloorMarker,
  desk: DeskAvailabilityDto | undefined,
  slot: DeskBookingSlot,
  titleOf: (number: string, state: DeskState) => string
): FloorMarker {
  if (!desk) {
    // a marker that is no (saved) desk only decorates the plan
    return readDeskMarker(marker)
      ? { ...marker, disabled: true, color: DESK_STATE_COLORS.inactive }
      : { ...marker, disabled: true };
  }
  const state = deskState(desk, slot);
  return {
    ...marker,
    label: desk.number,
    color: DESK_STATE_COLORS[state],
    title: titleOf(desk.number, state),
    disabled: state === 'inactive' || undefined,
    badge:
      state === 'partly'
        ? { color: PARTLY_BOOKED_BADGE_COLOR, text: '½' }
        : undefined,
  };
}

/** A desk in the list of the booking page. */
export interface DeskListEntry {
  desk: DeskAvailabilityDto;
  description: string | null;
  state: DeskState;
  /** The bookings in slot order. */
  bookings: DeskAvailabilityBookingDto[];
}

/** The desks of a floor in the list of the booking page. */
export interface DeskListFloor {
  id: string;
  name: string;
  desks: DeskListEntry[];
}

/** Whether a desk can still be booked for (part of) the slot. */
export function isAvailable(state: DeskState): boolean {
  return state === 'free' || state === 'partly';
}

/**
 * The desks of the plan per floor in the order of the floors, sorted by
 * number (`A-2` before `A-10`), with their state for the slot. Floors
 * without desks are left out.
 */
export function deskList(
  layout: FloorPlan,
  availability: FloorPlanAvailabilityDto | undefined,
  slot: DeskBookingSlot,
  descriptions: ReadonlyMap<string, string | null | undefined> = new Map()
): DeskListFloor[] {
  const desks = new Map(
    (availability?.desks ?? []).map(desk => [desk.markerId, desk])
  );
  return layout.floors
    .map(floor => ({
      id: floor.id,
      name: floor.name,
      desks: floor.markers
        .map(marker => desks.get(marker.id))
        .filter(desk => desk !== undefined)
        .sort((a, b) =>
          a.number.localeCompare(b.number, undefined, { numeric: true })
        )
        .map(desk => ({
          desk,
          description: descriptions.get(desk.deskId) ?? null,
          state: deskState(desk, slot),
          bookings: sortedBookings(desk),
        })),
    }))
    .filter(floor => floor.desks.length);
}

/** Booking rules of the backend with a message of their own. */
const BOOKING_ERRORS: DeskBookingErrorCode[] = [
  'DESK_BOOKING_NOT_EMPLOYED',
  'DESK_ALREADY_BOOKED',
  'PERSON_ALREADY_BOOKED',
  'DESK_INACTIVE',
  'DATE_IN_PAST',
  'OUTSIDE_BOOKING_WINDOW',
];

/**
 * The message of a rejected booking or cancellation: the violated booking
 * rules by their codes (`persons.deskBooking.bookingErrors.<code>`), else the
 * message of the error.
 */
export function bookingErrorMessage(
  error: ApiError,
  translate: (key: string) => string
): string {
  const messages = error.details.map(detail =>
    detail.code && BOOKING_ERRORS.includes(detail.code as DeskBookingErrorCode)
      ? translate(`persons.deskBooking.bookingErrors.${detail.code}`)
      : detail.message
  );
  return messages.length ? messages.join(' ') : error.message;
}

/** ISO date (`yyyy-MM-dd`) as used by the API. */
export function isoDate(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function today(): string {
  return isoDate(startOfDay(new Date()));
}

/** The last bookable date: today plus the booking window. */
export function lastBookableDate(windowDays: number): string {
  return isoDate(addDays(startOfDay(new Date()), windowDays));
}

/** The date clamped to the booking window, today if not given or invalid. */
export function clampDate(date: string | null, windowDays: number): string {
  const first = today();
  const last = lastBookableDate(windowDays);
  if (!date || Number.isNaN(parseISO(date).getTime())) return first;
  return date < first ? first : date > last ? last : date;
}
