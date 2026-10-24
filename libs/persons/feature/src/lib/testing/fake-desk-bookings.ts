import { CollectionDto, ProcessRequestDto } from '@eam-js/backend/api';
import { ApiError } from '@eam-js/core/http';
import {
  BookingPersonDto,
  CreateDeskBookingDto,
  DeskBookingDto,
  DeskBookingErrorCode,
  FloorPlanAvailabilityDto,
} from '@eam-js/persons/api';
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
}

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
 * Today, Bob booked A-2 in the morning, Carla A-3 for the full day and I A-4
 * in the afternoon; tomorrow I booked B-1, Carla B-2 in the morning.
 */
export class FakeDeskBookings {
  private bookings: FakeBooking[] = [
    seed('A-2', 0, 'MORNING', BOB),
    seed('A-3', 0, 'FULL_DAY', CARLA),
    seed('A-4', 0, 'AFTERNOON', ME),
    seed('B-1', 1, 'FULL_DAY', ME),
    seed('B-2', 1, 'MORNING', CARLA),
  ];
  private nextId = 1;

  constructor(private readonly organizationId: string) {}

  availability(
    _organizationId: string,
    floorPlanId: string,
    date: string
  ): Observable<FloorPlanAvailabilityDto> {
    const floorPlan = this.floorPlan(floorPlanId);
    return of({
      date,
      bookingWindowDays: BOOKING_WINDOW_DAYS,
      desks: (floorPlan?.desks ?? []).map(desk => ({
        deskId: desk.id,
        markerId: desk.markerId,
        number: desk.number,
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
      })),
    });
  }

  book(
    _organizationId: string,
    payload: ProcessRequestDto<CreateDeskBookingDto>
  ): Observable<DeskBookingDto> {
    const booking = payload.data;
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
    if (this.bookings.some(b => b.person === ME && overlaps(b))) {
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
      person: ME,
    };
    this.bookings = [...this.bookings, created];
    return of(this.toDto(created));
  }

  cancel(bookingId: string): Observable<void> {
    this.bookings = this.bookings.filter(booking => booking.id !== bookingId);
    return of(undefined);
  }

  mine(from?: string): Observable<CollectionDto<DeskBookingDto>> {
    const order = ['FULL_DAY', 'MORNING', 'AFTERNOON'];
    const data = this.bookings
      .filter(
        booking => booking.person === ME && booking.date >= (from ?? day(0))
      )
      .sort(
        (a, b) =>
          a.date.localeCompare(b.date) ||
          order.indexOf(a.slot) - order.indexOf(b.slot)
      )
      .map(booking => this.toDto(booking));
    return of({
      data,
      meta: {
        count: data.length,
        filterCount: data.length,
        totalCount: data.length,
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
      date: booking.date,
      slot: booking.slot,
      person: booking.person,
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
