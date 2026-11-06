import { emptyPlan, FloorPlan } from '@vuestra/pro/floor-editor';
import {
  DAYS_OF_WEEK,
  DeskAvailabilityDto,
  DeskBookingSlot,
} from '@vuestra/persons/api';
import { ApiError } from '@vuestra/core/http';
import {
  bookingErrorMessage,
  bookingPlan,
  clampDate,
  DESK_STATE_COLORS,
  deskList,
  deskState,
  freeSlots,
  lastBookableDate,
  slotsOverlap,
  sortedBookings,
  today,
} from './desk-booking-model';

/** Availability without restricting policies. */
const NO_POLICIES = {
  bookableWeekdays: [...DAYS_OF_WEEK],
  closures: [],
  capacity: [],
  maxUpcomingBookings: 0,
  upcomingBookings: 0,
  cancellationCutoffDays: 0,
};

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
        ...NO_POLICIES,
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

  it('lists the desks per floor sorted by number', () => {
    const layout: FloorPlan = {
      ...emptyPlan(),
      floors: [
        { id: 'f1', name: 'Ground', walls: [], markers: [] },
        {
          id: 'f2',
          name: 'First',
          walls: [],
          markers: [
            { id: 'm10', x: 0, y: 0 },
            { id: 'm2', x: 0, y: 0 },
            { id: 'plant', x: 0, y: 0, icon: 'eco' },
          ],
        },
      ],
    };
    const a10 = { ...desk([]), deskId: 'd10', markerId: 'm10', number: 'A-10' };
    const a2 = {
      ...desk([
        ['AFTERNOON', false],
        ['MORNING', false],
      ]),
      deskId: 'd2',
      markerId: 'm2',
      number: 'A-2',
    };

    const floors = deskList(
      layout,
      {
        date: today(),
        bookingWindowDays: 14,
        ...NO_POLICIES,
        desks: [a10, a2],
      },
      'MORNING',
      new Map([['d2', 'Window seat']])
    );

    expect(floors).toHaveLength(1);
    expect(floors[0]).toMatchObject({ id: 'f2', name: 'First' });
    expect(floors[0].desks.map(entry => entry.desk.number)).toEqual([
      'A-2',
      'A-10',
    ]);
    expect(floors[0].desks[0]).toMatchObject({
      description: 'Window seat',
      state: 'booked',
    });
    expect(floors[0].desks[0].bookings.map(booking => booking.slot)).toEqual([
      'MORNING',
      'AFTERNOON',
    ]);
    expect(floors[0].desks[1]).toMatchObject({
      description: null,
      state: 'free',
    });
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
