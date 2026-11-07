import { addDays, startOfDay } from 'date-fns';
import { isoDate } from './desk-booking-model';
import {
  dayOfWeek,
  initialSeries,
  isBookable,
  toRecurrence,
} from './desk-booking-series-model';

describe('desk booking series model', () => {
  it('should name the weekday of a date', () => {
    expect(dayOfWeek('2026-11-09')).toBe('MONDAY');
    expect(dayOfWeek('2026-11-15')).toBe('SUNDAY');
  });

  it('should repeat weekly on the start weekday for four weeks', () => {
    const series = initialSeries('2026-11-11', 'MORNING', 365);

    expect(series).toMatchObject({
      slot: 'MORNING',
      frequency: 'WEEKLY',
      interval: 1,
      weekdays: ['WEDNESDAY'],
    });
    expect(series.endDate).toEqual(new Date(2026, 11, 9));
  });

  it('should end the initial series at the horizon', () => {
    const start = startOfDay(new Date());

    const series = initialSeries(isoDate(start), 'FULL_DAY', 7);

    expect(series.endDate).toEqual(addDays(start, 7));
  });

  it('should send weekdays in week order and only for weekly series', () => {
    const weekly = toRecurrence(
      {
        slot: 'FULL_DAY',
        frequency: 'WEEKLY',
        interval: 2,
        weekdays: ['FRIDAY', 'MONDAY'],
        endDate: new Date(2026, 11, 31),
      },
      'desk-1',
      '2026-11-16',
      'person-2'
    );
    expect(weekly).toEqual({
      deskId: 'desk-1',
      slot: 'FULL_DAY',
      startDate: '2026-11-16',
      endDate: '2026-12-31',
      frequency: 'WEEKLY',
      interval: 2,
      weekdays: ['MONDAY', 'FRIDAY'],
      personId: 'person-2',
    });

    const daily = toRecurrence(
      {
        slot: 'MORNING',
        frequency: 'DAILY',
        interval: 1,
        weekdays: ['MONDAY'],
        endDate: new Date(2026, 10, 20),
      },
      'desk-1',
      '2026-11-16'
    );
    expect(daily).not.toHaveProperty('weekdays');
    expect(daily).not.toHaveProperty('personId');
  });

  it('should need an end date', () => {
    expect(
      toRecurrence(
        {
          slot: 'MORNING',
          frequency: 'DAILY',
          interval: 1,
          weekdays: [],
          endDate: null,
        },
        'desk-1',
        '2026-11-16'
      )
    ).toBeNull();
  });

  it('should tell bookable occurrences', () => {
    expect(isBookable({ date: '2026-11-16', violations: [] })).toBe(true);
    expect(
      isBookable({
        date: '2026-11-17',
        violations: [{ errorCode: 'DESK_ALREADY_BOOKED' }],
      })
    ).toBe(false);
  });
});
