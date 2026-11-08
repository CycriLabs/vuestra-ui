import { FloorMarker, FloorPlan } from '@vuestra/pro/floor-editor';
import {
  BookingPersonDto,
  DAYS_OF_WEEK,
  DayOfWeek,
  DeskAvailabilityBookingDto,
  DeskAvailabilityDto,
  DeskBookingErrorCode,
  DeskBookingSlot,
  DeskType,
  deskTypeOf,
  FloorPlanAvailabilityDto,
  FloorPlanClosureDto,
  readDeskMarker,
  SlotCapacityDto,
} from '@vuestra/persons/api';
import { ApiError } from '@vuestra/core/http';
import { addDays, format, parseISO, startOfDay } from 'date-fns';

export const DESK_BOOKING_SLOTS: DeskBookingSlot[] = [
  'FULL_DAY',
  'MORNING',
  'AFTERNOON',
];

/** How a desk is shown for the selected slot. */
export type DeskState =
  | 'free'
  | 'partly'
  | 'booked'
  | 'mine'
  | 'colleague'
  | 'restricted'
  | 'inactive';

export const DESK_STATE_COLORS: Record<DeskState, string> = {
  free: '#16a34a',
  partly: '#16a34a',
  booked: '#dc2626',
  // distinct from the red of booked desks, whatever the theme's primary color
  mine: '#2563eb',
  // booked by a favourite colleague
  colleague: '#ea580c',
  // reserved for teams the person is no member of
  restricted: '#a21caf',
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

const NO_FAVOURITES: ReadonlySet<string> = new Set();

/** Whether a favourite colleague, by person id, made the booking. */
export function isFavouriteBooking(
  booking: DeskAvailabilityBookingDto,
  favourites: ReadonlySet<string>
): boolean {
  return !booking.mine && !!booking.person && favourites.has(booking.person.id);
}

/** Whether no half day of the slot is free any more. */
function fullyBooked(desk: DeskAvailabilityDto, slot: DeskBookingSlot) {
  return halfDays(slot).every(half =>
    desk.bookings.some(booking => slotsOverlap(booking.slot, half))
  );
}

/**
 * The state of a desk for the slot, from its bookings on the day: booked when
 * no half day of the slot is free, partly booked when it has bookings but a
 * half day of the slot (or the other half day) is still free. Desks a
 * favourite colleague booked in an overlapping slot are shown as theirs.
 */
export function deskState(
  desk: DeskAvailabilityDto,
  slot: DeskBookingSlot,
  favourites: ReadonlySet<string> = NO_FAVOURITES
): DeskState {
  if (!desk.active) return 'inactive';
  const overlapping = desk.bookings.filter(booking =>
    slotsOverlap(booking.slot, slot)
  );
  if (overlapping.some(booking => booking.mine)) return 'mine';
  if (overlapping.some(booking => isFavouriteBooking(booking, favourites)))
    return 'colleague';
  if (desk.restricted) return 'restricted';
  if (fullyBooked(desk, slot)) return 'booked';
  return desk.bookings.length ? 'partly' : 'free';
}

/**
 * Whether a desk can still be booked for (part of) the slot; a desk of a
 * colleague as long as a half day of the slot is free.
 */
export function deskAvailable(
  desk: DeskAvailabilityDto,
  slot: DeskBookingSlot,
  state: DeskState
): boolean {
  if (state === 'colleague') {
    return !desk.restricted && !fullyBooked(desk, slot);
  }
  return isAvailable(state);
}

/** The slots the desk can still be booked for on the day. */
export function freeSlots(desk: DeskAvailabilityDto): DeskBookingSlot[] {
  if (!desk.active || desk.restricted) return [];
  return DESK_BOOKING_SLOTS.filter(
    slot => !desk.bookings.some(booking => slotsOverlap(booking.slot, slot))
  );
}

/** The full name of a person who booked a desk. */
export function personName(
  person: Pick<BookingPersonDto, 'firstName' | 'lastName'>
): string {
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
 * The layout for `vp-floor-viewer`: desks are colored by their state for the
 * slot, inactive desks disabled, partly booked desks get a badge; markers that
 * are no desks, or desks of another type than the one booked, are left out of
 * the selection. `titleOf` names a desk in its state for tooltips and screen
 * readers.
 */
export function bookingPlan(
  layout: FloorPlan,
  availability: FloorPlanAvailabilityDto | undefined,
  slot: DeskBookingSlot,
  titleOf: (number: string, state: DeskState) => string,
  favourites: ReadonlySet<string> = NO_FAVOURITES,
  type: DeskType = 'DESK'
): FloorPlan {
  const desks = new Map(
    (availability?.desks ?? []).map(desk => [desk.markerId, desk])
  );
  return {
    ...layout,
    floors: layout.floors.map(floor => ({
      ...floor,
      markers: floor.markers.map(marker =>
        bookingMarker(
          marker,
          desks.get(marker.id),
          slot,
          titleOf,
          favourites,
          type
        )
      ),
    })),
  };
}

function bookingMarker(
  marker: FloorMarker,
  desk: DeskAvailabilityDto | undefined,
  slot: DeskBookingSlot,
  titleOf: (number: string, state: DeskState) => string,
  favourites: ReadonlySet<string>,
  type: DeskType
): FloorMarker {
  if (!desk) {
    // a marker that is no (saved) desk of the type only decorates the plan
    const data = readDeskMarker(marker);
    return data && deskTypeOf(data) === type
      ? { ...marker, disabled: true, color: DESK_STATE_COLORS.inactive }
      : { ...marker, disabled: true };
  }
  const state = deskState(desk, slot, favourites);
  const partly =
    state === 'partly' ||
    (state === 'colleague' && deskAvailable(desk, slot, state));
  return {
    ...marker,
    label: desk.number,
    color: DESK_STATE_COLORS[state],
    title: titleOf(desk.number, state),
    disabled: state === 'inactive' || undefined,
    badge: partly ? { color: PARTLY_BOOKED_BADGE_COLOR, text: '½' } : undefined,
  };
}

/** Keys of the booking page with own wording for parking spaces. */
const TYPE_KEYS = new Set([
  'selectDesk',
  'deskTitle',
  'noBookings',
  'fullyBooked',
  'inactiveText',
  'restrictedText',
  'restrictedForText',
  'deskList.title',
  'deskList.onlyAvailable',
  'deskList.empty',
  'deskList.noneAvailable',
  'notifications.booked',
]);

/**
 * The key of the booking page for the desk type, `types.<TYPE>.<key>` where
 * parking spaces are worded differently than desks.
 */
export function typeKey(type: DeskType, key: string): string {
  return type === 'PARKING_SPACE' && TYPE_KEYS.has(key)
    ? `types.${type}.${key}`
    : key;
}

/** A desk in the list of the booking page. */
export interface DeskListEntry {
  desk: DeskAvailabilityDto;
  description: string | null;
  state: DeskState;
  /** Whether the desk can still be booked for (part of) the slot. */
  available: boolean;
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
  descriptions: ReadonlyMap<string, string | null | undefined> = new Map(),
  favourites: ReadonlySet<string> = NO_FAVOURITES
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
        .map(desk => {
          const state = deskState(desk, slot, favourites);
          return {
            desk,
            description: descriptions.get(desk.deskId) ?? null,
            state,
            available: deskAvailable(desk, slot, state),
            bookings: sortedBookings(desk),
          };
        }),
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
  'WEEKDAY_NOT_BOOKABLE',
  'FLOOR_PLAN_CLOSED',
  'CAPACITY_REACHED',
  'MAX_UPCOMING_BOOKINGS_REACHED',
  'CANCELLATION_CUTOFF_PASSED',
  'DESK_RESTRICTED',
  'DESK_BOOKING_NOT_UPCOMING',
  'RECURRING_BOOKINGS_DISABLED',
  'SERIES_END_BEFORE_START',
  'SERIES_OUTSIDE_HORIZON',
  'SERIES_WEEKDAYS_REQUIRED',
  'SERIES_HAS_NO_VALID_OCCURRENCE',
  'COLLEAGUE_SELF',
  'ANALYTICS_RANGE_INVALID',
  'PRESENCE_REPORT_DISABLED',
  'DESK_TYPE_MISMATCH',
  'DESK_BOOKING_SLOT_REQUIRED',
  'TIME_RANGE_NOT_SUPPORTED',
  'ROOM_TIME_REQUIRED',
  'ROOM_TIME_INVALID',
  'ROOM_TIME_IN_PAST',
  'OUTSIDE_OPENING_HOURS',
  'ROOM_MAX_DURATION_EXCEEDED',
  'ROOM_ALREADY_BOOKED',
  'ROOM_CAPACITY_EXCEEDED',
  'ROOM_TITLE_REQUIRED',
  'ATTENDEE_NOT_EMPLOYED',
  'ROOM_SERIES_NOT_SUPPORTED',
];

/**
 * The message of a rejected booking or cancellation: the violated booking
 * rules by their codes (`persons.deskBooking.bookingErrors.<code>`), else the
 * message of the error.
 */
/**
 * The message of a violated booking rule, e.g. of an occurrence in a series
 * preview: by its code, else the message of the backend.
 */
export function violationMessage(
  violation: { errorCode?: string | null; message?: string | null },
  translate: (key: string) => string
): string {
  const code = violation.errorCode as DeskBookingErrorCode | undefined;
  return code && BOOKING_ERRORS.includes(code)
    ? translate(`persons.deskBooking.bookingErrors.${code}`)
    : (violation.message ?? '');
}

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

/** The day of the week of a date. */
export function dayOfWeek(date: Date): DayOfWeek {
  // getDay() counts from Sunday
  return DAYS_OF_WEEK[(date.getDay() + 6) % 7];
}

/** The closure covering the ISO date, if any. */
export function closureOn(
  date: string,
  closures: readonly FloorPlanClosureDto[] | undefined
): FloorPlanClosureDto | null {
  return (
    closures?.find(closure => closure.from <= date && date <= closure.until) ??
    null
  );
}

/** Whether desks can be booked on the day: a bookable weekday, not closed. */
export function isBookableDay(
  date: Date,
  weekdays: readonly DayOfWeek[] | undefined,
  closures: readonly FloorPlanClosureDto[] | undefined
): boolean {
  return (
    (!weekdays || weekdays.includes(dayOfWeek(date))) &&
    !closureOn(isoDate(date), closures)
  );
}

/** Why desks of a floor plan cannot be booked for a slot of a day. */
export type BookingBlock =
  | { reason: 'weekday'; weekday: DayOfWeek }
  | { reason: 'closed'; closure: FloorPlanClosureDto }
  | { reason: 'capacity'; capacity: SlotCapacityDto }
  | { reason: 'limit'; max: number; upcoming: number };

/** Capacity, booked and free desks of the slot, if reported. */
export function slotCapacity(
  availability: FloorPlanAvailabilityDto | undefined,
  slot: DeskBookingSlot
): SlotCapacityDto | null {
  return (
    availability?.capacity?.find(capacity => capacity.slot === slot) ?? null
  );
}

/**
 * Why no desk can be booked for the slot on the day of the availability, or
 * `null` if the policies allow it. Bookings for someone else are not limited
 * by the upcoming bookings of the current person.
 */
export function bookingBlock(
  availability: FloorPlanAvailabilityDto | undefined,
  slot: DeskBookingSlot,
  options: { ignoreLimit?: boolean } = {}
): BookingBlock | null {
  if (!availability) return null;
  const weekday = dayOfWeek(parseISO(availability.date));
  if (
    availability.bookableWeekdays &&
    !availability.bookableWeekdays.includes(weekday)
  ) {
    return { reason: 'weekday', weekday };
  }
  const closure = closureOn(availability.date, availability.closures);
  if (closure) return { reason: 'closed', closure };
  const capacity = slotCapacity(availability, slot);
  if (capacity && capacity.free <= 0) return { reason: 'capacity', capacity };
  if (
    !options.ignoreLimit &&
    availability.maxUpcomingBookings > 0 &&
    availability.upcomingBookings >= availability.maxUpcomingBookings
  ) {
    return {
      reason: 'limit',
      max: availability.maxUpcomingBookings,
      upcoming: availability.upcomingBookings,
    };
  }
  return null;
}

/**
 * The slots that cannot be booked: all of them while the day is blocked by
 * the weekdays, a closure or the limit, else those without free capacity.
 */
export function blockedSlots(
  availability: FloorPlanAvailabilityDto | undefined,
  options: { ignoreLimit?: boolean } = {}
): DeskBookingSlot[] {
  return DESK_BOOKING_SLOTS.filter(
    slot => !!bookingBlock(availability, slot, options)
  );
}

/**
 * The last day a booking of the ISO date can be cancelled with a cutoff of
 * days before it; the day itself without cutoff.
 */
export function lastCancellationDate(date: string, cutoffDays: number): string {
  return isoDate(addDays(parseISO(date), -Math.max(0, cutoffDays)));
}

/** Whether a booking of the ISO date can still be cancelled today. */
export function canCancel(date: string, cutoffDays: number): boolean {
  return today() <= lastCancellationDate(date, cutoffDays);
}

/** Marks the bookings of the person as "mine", as they would see them. */
export function viewedBy(
  availability: FloorPlanAvailabilityDto | undefined,
  personId: string | undefined
): FloorPlanAvailabilityDto | undefined {
  if (!availability || !personId) return availability;
  return {
    ...availability,
    desks: availability.desks.map(desk => ({
      ...desk,
      bookings: desk.bookings.map(booking => ({
        ...booking,
        // without a person, the booking is not the viewed person's
        mine: booking.person ? booking.person.id === personId : booking.mine,
      })),
    })),
  };
}
