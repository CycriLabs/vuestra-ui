import { emptyPlan, FloorPlan } from '@vuestra/pro/floor-editor';
import {
  DAYS_OF_WEEK,
  DeskAvailabilityDto,
  DeskBookingSlot,
  FloorPlanAvailabilityDto,
} from '@vuestra/persons/api';
import { addDays, parseISO } from 'date-fns';
import { ApiError } from '@vuestra/core/http';
import {
  blockedSlots,
  bookingBlock,
  bookingErrorMessage,
  bookingPlan,
  canCancel,
  clampDate,
  closureOn,
  dayOfWeek,
  DESK_STATE_COLORS,
  deskAvailable,
  deskList,
  deskState,
  freeSlots,
  isBookableDay,
  isoDate,
  lastBookableDate,
  lastCancellationDate,
  slotsOverlap,
  sortedBookings,
  today,
  viewedBy,
} from './desk-booking-model';

/** Availability without restricting policies. */
const NO_POLICIES = {
  bookableWeekdays: [...DAYS_OF_WEEK],
  closures: [],
  capacity: [],
  maxUpcomingBookings: 0,
  upcomingBookings: 0,
  cancellationCutoffDays: 0,
  opensAt: '08:00:00',
  closesAt: '18:00:00',
  roomMaxDurationMinutes: 480,
};

function desk(
  bookings: [DeskBookingSlot, boolean][],
  active = true
): DeskAvailabilityDto {
  return {
    deskId: 'd1',
    markerId: 'm1',
    number: 'A-1',
    type: 'DESK',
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

  it('shows desks of favourite colleagues as theirs while a half day is free', () => {
    const bob = new Set(['p']);
    const morning = desk([['MORNING', false]]);

    expect(deskState(morning, 'FULL_DAY', bob)).toBe('colleague');
    expect(deskAvailable(morning, 'FULL_DAY', 'colleague')).toBe(true);
    expect(deskState(morning, 'MORNING', bob)).toBe('colleague');
    expect(deskAvailable(morning, 'MORNING', 'colleague')).toBe(false);
    // the afternoon does not overlap the booking of the colleague
    expect(deskState(morning, 'AFTERNOON', bob)).toBe('partly');
    expect(deskState(desk([['MORNING', true]]), 'MORNING', bob)).toBe('mine');
    expect(deskState(morning, 'MORNING', new Set(['other']))).toBe('booked');
  });

  it('marks partly booked desks of colleagues with a badge', () => {
    const layout: FloorPlan = emptyPlan();
    layout.floors[0].markers = [
      { id: 'm1', x: 0, y: 0, data: { desk: { number: 'A-1' } } },
    ];
    const [marker] = bookingPlan(
      layout,
      {
        date: today(),
        bookingWindowDays: 14,
        ...NO_POLICIES,
        desks: [desk([['MORNING', false]])],
      },
      'FULL_DAY',
      (number, state) => `${number} ${state}`,
      new Set(['p'])
    ).floors[0].markers;

    expect(marker.color).toBe(DESK_STATE_COLORS.colleague);
    expect(marker.title).toBe('A-1 colleague');
    expect(marker.badge?.text).toBe('½');
  });

  it('shows desks reserved for other teams as restricted, unless booked by me', () => {
    const restricted = { ...desk([]), restricted: true };

    expect(deskState(restricted, 'FULL_DAY')).toBe('restricted');
    expect(freeSlots(restricted)).toEqual([]);
    expect(
      deskState({ ...desk([['MORNING', true]]), restricted: true }, 'MORNING')
    ).toBe('mine');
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
      { code: 'DESK_RESTRICTED', message: 'restricted' },
    ]);

    expect(bookingErrorMessage(error, translate)).toBe(
      '<DESK_ALREADY_BOOKED> Something else. <DESK_RESTRICTED>'
    );
    expect(bookingErrorMessage(new ApiError('Gone', 404), translate)).toBe(
      'Gone'
    );
  });

  describe('booking policies', () => {
    // a Monday
    const MONDAY = '2099-06-01';
    const CLOSURE = {
      id: 'c1',
      floorPlanId: 'fp',
      from: '2099-06-01',
      until: '2099-06-02',
      reason: 'Move',
    };

    function availability(
      changes: Partial<FloorPlanAvailabilityDto> = {}
    ): FloorPlanAvailabilityDto {
      return {
        date: MONDAY,
        bookingWindowDays: 14,
        desks: [],
        ...NO_POLICIES,
        capacity: (['FULL_DAY', 'MORNING', 'AFTERNOON'] as const).map(slot => ({
          slot,
          capacity: 4,
          booked: 1,
          free: 3,
        })),
        ...changes,
      };
    }

    it('names the day of the week', () => {
      expect(dayOfWeek(parseISO(MONDAY))).toBe('MONDAY');
      expect(dayOfWeek(parseISO('2099-06-07'))).toBe('SUNDAY');
    });

    it('finds the closure covering a day', () => {
      expect(closureOn('2099-06-02', [CLOSURE])).toBe(CLOSURE);
      expect(closureOn('2099-06-03', [CLOSURE])).toBeNull();
      expect(closureOn(MONDAY, undefined)).toBeNull();
    });

    it('allows bookable weekdays that are not closed', () => {
      const weekdays = DAYS_OF_WEEK.slice(0, 5);
      expect(isBookableDay(parseISO('2099-06-03'), weekdays, [CLOSURE])).toBe(
        true
      );
      expect(isBookableDay(parseISO(MONDAY), weekdays, [CLOSURE])).toBe(false);
      expect(isBookableDay(parseISO('2099-06-06'), weekdays, [])).toBe(false);
      expect(isBookableDay(parseISO('2099-06-06'), undefined, undefined)).toBe(
        true
      );
    });

    it('allows booking without restricting policies', () => {
      expect(bookingBlock(availability(), 'FULL_DAY')).toBeNull();
      expect(bookingBlock(undefined, 'FULL_DAY')).toBeNull();
      expect(blockedSlots(availability())).toEqual([]);
    });

    it('blocks days that are not bookable weekdays', () => {
      const blocked = availability({ bookableWeekdays: ['TUESDAY'] });

      expect(bookingBlock(blocked, 'MORNING')).toEqual({
        reason: 'weekday',
        weekday: 'MONDAY',
      });
      expect(blockedSlots(blocked)).toEqual([
        'FULL_DAY',
        'MORNING',
        'AFTERNOON',
      ]);
    });

    it('blocks closed days', () => {
      expect(
        bookingBlock(availability({ closures: [CLOSURE] }), 'FULL_DAY')
      ).toEqual({ reason: 'closed', closure: CLOSURE });
    });

    it('blocks the slots without free capacity', () => {
      const full = { capacity: 2, booked: 2, free: 0 };
      const blocked = availability({
        capacity: [
          { slot: 'FULL_DAY', ...full },
          { slot: 'MORNING', ...full },
          { slot: 'AFTERNOON', capacity: 2, booked: 1, free: 1 },
        ],
      });

      expect(bookingBlock(blocked, 'MORNING')).toEqual({
        reason: 'capacity',
        capacity: { slot: 'MORNING', ...full },
      });
      expect(blockedSlots(blocked)).toEqual(['FULL_DAY', 'MORNING']);
    });

    it('blocks booking once the upcoming bookings reach the limit', () => {
      const blocked = availability({
        maxUpcomingBookings: 2,
        upcomingBookings: 2,
      });

      expect(bookingBlock(blocked, 'FULL_DAY')).toEqual({
        reason: 'limit',
        max: 2,
        upcoming: 2,
      });
      expect(
        bookingBlock(blocked, 'FULL_DAY', { ignoreLimit: true })
      ).toBeNull();
      expect(
        bookingBlock(
          availability({ maxUpcomingBookings: 2, upcomingBookings: 1 }),
          'FULL_DAY'
        )
      ).toBeNull();
    });

    it('allows cancelling until the cutoff', () => {
      const inDays = (days: number) =>
        isoDate(addDays(parseISO(today()), days));

      expect(lastCancellationDate(MONDAY, 2)).toBe('2099-05-30');
      expect(lastCancellationDate(MONDAY, 0)).toBe(MONDAY);
      expect(canCancel(today(), 0)).toBe(true);
      expect(canCancel(inDays(2), 2)).toBe(true);
      expect(canCancel(inDays(1), 2)).toBe(false);
    });
  });

  it('shows the bookings of the person booked for as theirs', () => {
    const availability = {
      date: '2099-06-01',
      bookingWindowDays: 14,
      ...NO_POLICIES,
      desks: [desk([['MORNING', true]]), desk([['AFTERNOON', false]])],
    };

    expect(viewedBy(availability, undefined)).toBe(availability);
    expect(
      viewedBy(availability, 'p')!.desks.map(d => d.bookings[0].mine)
    ).toEqual([true, true]);
    expect(
      viewedBy(availability, 'other')!.desks.map(d => d.bookings[0].mine)
    ).toEqual([false, false]);
  });
});
