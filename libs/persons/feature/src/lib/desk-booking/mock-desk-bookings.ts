import { Service } from '@angular/core';
import { ApiError } from '@eam-js/core/http';
import {
  BookingPersonDto,
  CreateDeskBookingDto,
  DeskBookingDto,
  FloorPlanAvailabilityDto,
} from '@eam-js/persons/api';
import { addDays, startOfDay } from 'date-fns';
import { mockFloorPlans } from '../floor-plans/mock-floor-plans';
import { isoDate, slotsOverlap } from './desk-booking-model';

const BOOKING_WINDOW_DAYS = 14;
const ME: BookingPersonDto = { id: 'me', firstName: 'You' };
const BOB: BookingPersonDto = { id: 'bob', firstName: 'Bob', lastName: 'Doe' };
const CARLA: BookingPersonDto = {
  id: 'carla',
  firstName: 'Carla',
  lastName: 'Diaz',
};

interface MockBooking {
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

/**
 * Desk bookings kept in memory, until desk booking is attached to the API
 * (#495). Every organization shares the bookings of the mock floor plans.
 */
@Service()
export class MockDeskBookings {
  private readonly hq = 'b6f0d6f2-1c7e-4f4f-9d43-2f6a7c1e5a10';
  private bookings: MockBooking[] = [
    this.seed('A-2', 0, 'MORNING', BOB),
    this.seed('A-3', 0, 'FULL_DAY', CARLA),
    this.seed('A-4', 0, 'AFTERNOON', ME),
    this.seed('B-1', 1, 'FULL_DAY', ME),
    this.seed('B-2', 1, 'MORNING', CARLA),
  ];
  private nextId = this.bookings.length + 1;

  availability(
    organizationId: string,
    floorPlanId: string,
    date: string
  ): FloorPlanAvailabilityDto {
    const floorPlan = this.floorPlan(organizationId, floorPlanId);
    return {
      date,
      bookingWindowDays: BOOKING_WINDOW_DAYS,
      desks: (floorPlan.desks ?? []).map(desk => ({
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
    };
  }

  /** Books a desk with the rules of the backend, see `DeskBookingErrorCode`. */
  book(organizationId: string, booking: CreateDeskBookingDto): DeskBookingDto {
    const floorPlan = mockFloorPlans(organizationId).find(candidate =>
      candidate.desks?.some(desk => desk.id === booking.deskId)
    );
    const desk = floorPlan?.desks?.find(d => d.id === booking.deskId);
    if (!floorPlan || !desk) {
      throw new ApiError('Desk not found', 404);
    }
    const overlaps = (candidate: MockBooking) =>
      candidate.date === booking.date &&
      slotsOverlap(candidate.slot, booking.slot);
    if (!desk.active) throw new ApiError('The desk cannot be booked.', 400);
    if (
      this.bookings.some(
        b =>
          b.floorPlanId === floorPlan.id &&
          b.deskNumber === desk.number &&
          overlaps(b)
      )
    ) {
      throw new ApiError('The desk is already booked for this time.', 400);
    }
    if (this.bookings.some(b => b.person === ME && overlaps(b))) {
      throw new ApiError('You have already booked a desk for this time.', 400);
    }
    const created: MockBooking = {
      id: `mock-booking-${this.nextId++}`,
      floorPlanId: floorPlan.id,
      deskNumber: desk.number,
      date: booking.date,
      slot: booking.slot,
      person: ME,
    };
    this.bookings = [...this.bookings, created];
    return this.toDto(organizationId, created);
  }

  cancel(bookingId: string): void {
    this.bookings = this.bookings.filter(booking => booking.id !== bookingId);
  }

  /** Own bookings from the date on, ordered by date and slot. */
  mine(organizationId: string, from: string): DeskBookingDto[] {
    const order = ['FULL_DAY', 'MORNING', 'AFTERNOON'];
    return this.bookings
      .filter(booking => booking.person === ME && booking.date >= from)
      .sort(
        (a, b) =>
          a.date.localeCompare(b.date) ||
          order.indexOf(a.slot) - order.indexOf(b.slot)
      )
      .map(booking => this.toDto(organizationId, booking));
  }

  private toDto(organizationId: string, booking: MockBooking): DeskBookingDto {
    const floorPlan = this.floorPlan(organizationId, booking.floorPlanId);
    const desk = floorPlan.desks?.find(d => d.number === booking.deskNumber);
    return {
      id: booking.id,
      organizationId,
      floorPlanId: floorPlan.id,
      floorPlanName: floorPlan.name,
      floorId: desk?.floorId ?? '',
      deskId: desk?.id ?? '',
      deskNumber: booking.deskNumber,
      date: booking.date,
      slot: booking.slot,
      person: booking.person,
    };
  }

  private floorPlan(organizationId: string, floorPlanId: string) {
    const floorPlan = mockFloorPlans(organizationId).find(
      candidate => candidate.id === floorPlanId
    );
    if (!floorPlan) throw new ApiError('Floor plan not found', 404);
    return floorPlan;
  }

  private seed(
    deskNumber: string,
    offset: number,
    slot: DeskBookingDto['slot'],
    person: BookingPersonDto
  ): MockBooking {
    return {
      id: `mock-booking-${deskNumber}-${offset}`,
      floorPlanId: this.hq,
      deskNumber,
      date: day(offset),
      slot,
      person,
    };
  }
}
