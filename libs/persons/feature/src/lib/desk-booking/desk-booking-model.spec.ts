import { emptyPlan, FloorPlan } from '@eam-js/components/floor-editor';
import { DeskAvailabilityDto, DeskBookingSlot } from '@eam-js/persons/api';
import { ApiError } from '@eam-js/core/http';
import {
  bookingErrorMessage,
  bookingPlan,
  clampDate,
  DESK_STATE_COLORS,
  deskState,
  freeSlots,
  lastBookableDate,
  slotsOverlap,
  sortedBookings,
  today,
} from './desk-booking-model';

function desk(
  bookings: [DeskBookingSlot, boolean][],
  active = true
): DeskAvailabilityDto {
  return {
    deskId: 'd1',
    markerId: 'm1',
    number: 'A-1',
    active,
    bookings: bookings.map(([slot, mine], i) => ({
      id: `b${i}`,
      slot,
      mine,
      person: { id: 'p', firstName: 'Bob' },
    })),
  };
}

describe('desk booking model', () => {
  it('overlaps a full day with both halves', () => {
    expect(slotsOverlap('FULL_DAY', 'MORNING')).toBe(true);
    expect(slotsOverlap('AFTERNOON', 'FULL_DAY')).toBe(true);
    expect(slotsOverlap('MORNING', 'AFTERNOON')).toBe(false);
  });

  it('derives the state of a desk for the slot', () => {
    expect(deskState(desk([]), 'FULL_DAY')).toBe('free');
    expect(deskState(desk([['MORNING', false]]), 'AFTERNOON')).toBe('partly');
    expect(deskState(desk([['MORNING', false]]), 'FULL_DAY')).toBe('partly');
    expect(deskState(desk([['MORNING', false]]), 'MORNING')).toBe('booked');
    expect(deskState(desk([['FULL_DAY', false]]), 'AFTERNOON')).toBe('booked');
    expect(
      deskState(
        desk([
          ['MORNING', false],
          ['AFTERNOON', false],
        ]),
        'FULL_DAY'
      )
    ).toBe('booked');
    expect(deskState(desk([['MORNING', true]]), 'MORNING')).toBe('mine');
    expect(deskState(desk([], false), 'MORNING')).toBe('inactive');
  });

  it('lists the slots that are still free', () => {
    expect(freeSlots(desk([]))).toEqual(['FULL_DAY', 'MORNING', 'AFTERNOON']);
    expect(freeSlots(desk([['MORNING', false]]))).toEqual(['AFTERNOON']);
    expect(freeSlots(desk([['FULL_DAY', false]]))).toEqual([]);
    expect(freeSlots(desk([], false))).toEqual([]);
  });

  it('sorts bookings by slot', () => {
    expect(
      sortedBookings(
        desk([
          ['AFTERNOON', false],
          ['MORNING', true],
        ])
      ).map(booking => booking.slot)
    ).toEqual(['MORNING', 'AFTERNOON']);
  });

  it('colors the desk markers of the plan', () => {
    const layout: FloorPlan = emptyPlan();
    layout.floors[0].markers = [
      { id: 'm1', x: 0, y: 0, data: { desk: { number: 'A-1' } } },
      { id: 'm2', x: 0, y: 0, data: { desk: { number: 'A-2' } } },
      { id: 'plant', x: 0, y: 0, icon: 'eco' },
    ];
    const plan = bookingPlan(
      layout,
      {
        date: today(),
        bookingWindowDays: 14,
        desks: [desk([['MORNING', false]])],
      },
      'AFTERNOON',
      (number, state) => `${number} ${state}`
    );

    const [booked, unsaved, plant] = plan.floors[0].markers;
    expect(booked).toMatchObject({
      label: 'A-1',
      color: DESK_STATE_COLORS.partly,
      title: 'A-1 partly',
      badge: { text: '½' },
    });
    expect(unsaved).toMatchObject({ disabled: true });
    expect(plant).toMatchObject({ disabled: true });
  });

  it('keeps dates within the booking window', () => {
    expect(clampDate(null, 14)).toBe(today());
    expect(clampDate('2000-01-01', 14)).toBe(today());
    expect(clampDate('2999-01-01', 14)).toBe(lastBookableDate(14));
    expect(clampDate('not a date', 14)).toBe(today());
  });

  it('names the violated booking rules by their codes', () => {
    const translate = (key: string) => `<${key.split('.').at(-1)}>`;
    const error = new ApiError('Validation failed.', 400, [
      { code: 'DESK_ALREADY_BOOKED', message: 'already booked' },
      { code: 'SOMETHING_ELSE', message: 'Something else.' },
    ]);

    expect(bookingErrorMessage(error, translate)).toBe(
      '<DESK_ALREADY_BOOKED> Something else.'
    );
    expect(bookingErrorMessage(new ApiError('Gone', 404), translate)).toBe(
      'Gone'
    );
  });
});
