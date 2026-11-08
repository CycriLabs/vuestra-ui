import { CollectionDto, ProcessRequestDto } from '@vuestra/backend/api';
import { ApiError } from '@vuestra/core/http';
import {
  DeskAvailabilityDto,
  BookingPersonDto,
  CreateDeskBookingDto,
  DAYS_OF_WEEK,
  DeskBookingDto,
  DeskBookingErrorCode,
  DeskType,
  FloorPlanAvailabilityDto,
  FreeDeskDto,
  FreeDesksRequestDto,
  MyDeskBookingsRequestParamDto,
  OrganizationDeskBookingsRequestParamDto,
} from '@vuestra/persons/api';
import { addDays, startOfDay } from 'date-fns';
import { Observable, of, throwError } from 'rxjs';
import { isoDate, slotsOverlap } from '../desk-booking/desk-booking-model';
import { testFloorPlans } from './test-floor-plans';

const BOOKING_WINDOW_DAYS = 14;
const ME: BookingPersonDto = { id: 'me', firstName: 'Alice', lastName: 'Doe' };
const BOB: BookingPersonDto = { id: 'bob', firstName: 'Bob', lastName: 'Doe' };
const CARLA: BookingPersonDto = {
  id: 'carla',
  firstName: 'Carla',
  lastName: 'Diaz',
};
const HQ = 'b6f0d6f2-1c7e-4f4f-9d43-2f6a7c1e5a10';

interface FakeBooking {
  id: string;
  floorPlanId: string;
  deskNumber: string;
  date: string;
  slot: DeskBookingDto['slot'];
  person: BookingPersonDto;
  /** Who booked it, if not the person themselves. */
  createdBy?: BookingPersonDto;
  seriesId?: string;
}

const SLOT_ORDER = ['FULL_DAY', 'MORNING', 'AFTERNOON'];

function day(offset: number): string {
  return isoDate(addDays(startOfDay(new Date()), offset));
}

function rejected(code: DeskBookingErrorCode, message: string) {
  return throwError(
    () =>
      new ApiError(
        'Validation failed.',
        400,
        [{ code, message }],
        'VALIDATION_ERROR'
      )
  );
}

/**
 * A `DeskBookingsApiService` of the specs: the bookings of the test floor
 * plans of one organization, kept in memory with the rules of the backend.
 * Today, Bob booked A-2 in the morning, I booked A-3 for Carla for the full
 * day and A-4 for me in the afternoon; tomorrow I booked B-1 as part of a
 * series, Carla B-2 in the morning. In the
 * past, I booked A-1 yesterday in the morning and B-2 three days ago for the
 * full day.
 */
export class FakeDeskBookings {
  /** The type the availability was last read for. */
  availabilityType: DeskType = 'DESK';
  private bookings: FakeBooking[] = [
    seed('A-2', 0, 'MORNING', BOB),
    { ...seed('A-3', 0, 'FULL_DAY', CARLA), createdBy: ME },
    seed('A-4', 0, 'AFTERNOON', ME),
    { ...seed('B-1', 1, 'FULL_DAY', ME), seriesId: 'series-1' },
    seed('B-2', 1, 'MORNING', CARLA),
    seed('A-1', -1, 'MORNING', ME),
    seed('B-2', -3, 'FULL_DAY', ME),
  ];
  private nextId = 1;
  /** Policies reported with the availability, e.g. closures or limits. */
  policies: Partial<FloorPlanAvailabilityDto> = {};
  /** Restrictions and properties of desks, by number. */
  deskExtras: Record<string, Partial<DeskAvailabilityDto>> = {};
  /** The person the availability was last read for, if not the current one. */
  availabilityFor: string | null | undefined;

  constructor(private readonly organizationId: string) {}

  availability(
    _organizationId: string,
    floorPlanId: string,
    date: string,
    personId?: string | null,
    type: DeskType = 'DESK'
  ): Observable<FloorPlanAvailabilityDto> {
    this.availabilityFor = personId;
    this.availabilityType = type;
    const floorPlan = this.floorPlan(floorPlanId);
    const desks = (floorPlan?.desks ?? []).filter(desk => desk.type === type);
    const activeDesks = desks.filter(desk => desk.active);
    const numbers = new Set(desks.map(desk => desk.number));
    const onDay = this.bookings.filter(
      booking =>
        booking.floorPlanId === floorPlanId &&
        booking.date === date &&
        numbers.has(booking.deskNumber)
    );
    const taken = (slot: DeskBookingDto['slot']) =>
      onDay.filter(booking => slotsOverlap(booking.slot, slot)).length;
    return of({
      date,
      bookingWindowDays: BOOKING_WINDOW_DAYS,
      bookableWeekdays: [...DAYS_OF_WEEK],
      closures: [],
      capacity: (['FULL_DAY', 'MORNING', 'AFTERNOON'] as const).map(slot => ({
        slot,
        capacity: activeDesks.length,
        booked: taken(slot),
        free: Math.max(0, activeDesks.length - taken(slot)),
      })),
      maxUpcomingBookings: 0,
      upcomingBookings: this.bookings.filter(
        booking => booking.person === ME && booking.date >= day(0)
      ).length,
      cancellationCutoffDays: 0,
      opensAt: floorPlan?.opensAt ?? '08:00:00',
      closesAt: floorPlan?.closesAt ?? '18:00:00',
      roomMaxDurationMinutes: 480,
      desks: desks.map(desk => ({
        deskId: desk.id,
        markerId: desk.markerId,
        number: desk.number,
        type: desk.type,
        active: desk.active,
        bookings: this.bookings
          .filter(
            booking =>
              booking.floorPlanId === floorPlanId &&
              booking.deskNumber === desk.number &&
              booking.date === date
          )
          .map(booking => ({
            id: booking.id,
            slot: booking.slot,
            mine: booking.person === ME,
            person: booking.person,
          })),
        ...this.deskExtras[desk.number],
      })),
      ...this.policies,
    });
  }

  /** Active desks of the type without an overlapping booking on the date. */
  freeDesks(
    _organizationId: string,
    request: FreeDesksRequestDto
  ): Observable<FreeDeskDto[]> {
    const type = request.type ?? 'DESK';
    const slot = request.slot ?? 'FULL_DAY';
    return of(
      testFloorPlans(this.organizationId).flatMap(floorPlan =>
        (floorPlan.desks ?? [])
          .filter(
            desk =>
              desk.active &&
              desk.type === type &&
              !this.bookings.some(
                booking =>
                  booking.floorPlanId === floorPlan.id &&
                  booking.deskNumber === desk.number &&
                  booking.date === request.date &&
                  slotsOverlap(booking.slot, slot)
              )
          )
          .map(desk => ({
            floorPlanId: floorPlan.id,
            floorPlanName: floorPlan.name,
            building: floorPlan.building,
            floorId: desk.floorId,
            deskId: desk.id,
            markerId: desk.markerId,
            number: desk.number,
            type: desk.type,
          }))
      )
    );
  }

  book(
    _organizationId: string,
    payload: ProcessRequestDto<CreateDeskBookingDto>
  ): Observable<DeskBookingDto> {
    const booking = { ...payload.data, slot: payload.data.slot ?? 'FULL_DAY' };
    const person =
      [ME, BOB, CARLA].find(candidate => candidate.id === booking.personId) ??
      ME;
    const floorPlan = testFloorPlans(this.organizationId).find(candidate =>
      candidate.desks?.some(desk => desk.id === booking.deskId)
    );
    const desk = floorPlan?.desks?.find(d => d.id === booking.deskId);
    if (!floorPlan || !desk) {
      return throwError(() => new ApiError('Desk not found', 404));
    }
    const overlaps = (candidate: FakeBooking) =>
      candidate.date === booking.date &&
      slotsOverlap(candidate.slot, booking.slot);
    if (!desk.active) {
      return rejected('DESK_INACTIVE', 'The desk cannot be booked currently.');
    }
    if (
      this.bookings.some(
        b =>
          b.floorPlanId === floorPlan.id &&
          b.deskNumber === desk.number &&
          overlaps(b)
      )
    ) {
      return rejected('DESK_ALREADY_BOOKED', 'The desk is already booked.');
    }
    // a person books one desk of each type at a time
    const typeOf = (b: FakeBooking) =>
      this.floorPlan(b.floorPlanId)?.desks?.find(d => d.number === b.deskNumber)
        ?.type;
    if (
      this.bookings.some(
        b => b.person === person && overlaps(b) && typeOf(b) === desk.type
      )
    ) {
      return rejected(
        'PERSON_ALREADY_BOOKED',
        'You have already booked a desk.'
      );
    }
    const created: FakeBooking = {
      id: `booking-${this.nextId++}`,
      floorPlanId: floorPlan.id,
      deskNumber: desk.number,
      date: booking.date,
      slot: booking.slot,
      person,
      ...(person !== ME ? { createdBy: ME } : {}),
    };
    this.bookings = [...this.bookings, created];
    return of(this.toDto(created));
  }

  cancel(bookingId: string): Observable<void> {
    this.bookings = this.bookings.filter(booking => booking.id !== bookingId);
    return of(undefined);
  }

  cancelSeries(seriesId: string): Observable<void> {
    this.bookings = this.bookings.filter(
      booking => booking.seriesId !== seriesId
    );
    return of(undefined);
  }

  /** Own bookings as the backend selects, orders and pages them. */
  mine(
    filter: MyDeskBookingsRequestParamDto = {}
  ): Observable<CollectionDto<DeskBookingDto>> {
    const search = filter.search?.toLowerCase();
    return this.page(
      filter,
      booking =>
        booking.person === ME &&
        (!filter.organization?.length ||
          filter.organization.includes(this.organizationId)) &&
        (!search || booking.deskNumber.toLowerCase().includes(search))
    );
  }

  /** All bookings of the organization as the backend selects and pages them. */
  organizationBookings(
    _organizationId: string,
    filter: OrganizationDeskBookingsRequestParamDto = {}
  ): Observable<CollectionDto<DeskBookingDto>> {
    const search = filter.search?.toLowerCase();
    return this.page(filter, booking => {
      const dto = this.toDto(booking);
      return (
        (!filter.floorPlan?.length ||
          filter.floorPlan.includes(booking.floorPlanId)) &&
        (!filter.desk?.length || filter.desk.includes(dto.deskId)) &&
        (!filter.person?.length || filter.person.includes(booking.person.id)) &&
        (!search ||
          [
            booking.deskNumber,
            dto.floorPlanName,
            booking.person.firstName,
            booking.person.lastName ?? '',
          ].some(value => value.toLowerCase().includes(search)))
      );
    });
  }

  /** CSV of the filtered bookings; paging is ignored. */
  export(
    _organizationId: string,
    _filter?: OrganizationDeskBookingsRequestParamDto
  ): Observable<Blob> {
    return of(new Blob(['\uFEFFDate'], { type: 'text/csv' }));
  }

  private page(
    filter: MyDeskBookingsRequestParamDto,
    matches: (booking: FakeBooking) => boolean
  ): Observable<CollectionDto<DeskBookingDto>> {
    const today = day(0);
    const completed = filter.status === 'COMPLETED';
    const from =
      filter.status === 'UPCOMING' && (filter.from ?? '') < today
        ? today
        : (filter.from ?? (!filter.status && !filter.to ? today : ''));
    const to = completed && (filter.to ?? '9') >= today ? day(-1) : filter.to;
    const selected = this.bookings
      .filter(
        booking =>
          booking.date >= from &&
          (!to || booking.date <= to) &&
          (!filter.slot?.length || filter.slot.includes(booking.slot)) &&
          (!filter.type?.length ||
            filter.type.includes(this.toDto(booking).deskType)) &&
          matches(booking)
      )
      .sort(
        (a, b) =>
          (a.date.localeCompare(b.date) ||
            SLOT_ORDER.indexOf(a.slot) - SLOT_ORDER.indexOf(b.slot)) *
          (completed ? -1 : 1)
      );
    const skip = filter.$skip ?? 0;
    const data = selected
      .slice(skip, skip + (filter.$top ?? 100))
      .map(booking => this.toDto(booking));
    return of({
      data,
      meta: {
        count: data.length,
        filterCount: selected.length,
        totalCount: selected.length,
      },
    });
  }

  private toDto(booking: FakeBooking): DeskBookingDto {
    const floorPlan = this.floorPlan(booking.floorPlanId);
    const desk = floorPlan?.desks?.find(d => d.number === booking.deskNumber);
    return {
      id: booking.id,
      organizationId: this.organizationId,
      floorPlanId: booking.floorPlanId,
      floorPlanName: floorPlan?.name ?? '',
      floorId: desk?.floorId ?? '',
      deskId: desk?.id ?? '',
      deskNumber: booking.deskNumber,
      deskType: desk?.type ?? 'DESK',
      date: booking.date,
      slot: booking.slot,
      person: booking.person,
      createdBy: booking.createdBy ?? booking.person,
      seriesId: booking.seriesId ?? null,
    };
  }

  private floorPlan(floorPlanId: string) {
    return testFloorPlans(this.organizationId).find(
      candidate => candidate.id === floorPlanId
    );
  }
}

function seed(
  deskNumber: string,
  offset: number,
  slot: DeskBookingDto['slot'],
  person: BookingPersonDto
): FakeBooking {
  return {
    id: `booking-${deskNumber}-${offset}`,
    floorPlanId: HQ,
    deskNumber,
    date: day(offset),
    slot,
    person,
  };
}
