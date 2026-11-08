import { OccupancyDayDto } from '@vuestra/persons/api';
import { today } from '../desk-booking/desk-booking-model';
import {
  datesOf,
  defaultRange,
  FLOOR_PLAN_COLORS,
  floorPlanOccupancy,
  hoursOf,
  occupancy,
  occupancySeries,
  presenceRows,
  rangeDays,
  totalOccupancy,
  weekdaySeries,
} from './desk-analytics-model';

function day(
  date: string,
  floorPlanId: string,
  bookedSlots: number,
  bookableSlots: number
): OccupancyDayDto {
  return {
    date,
    floorPlanId,
    floorPlanName: floorPlanId.toUpperCase(),
    bookedSlots,
    bookableSlots,
  };
}

describe('desk analytics model', () => {
  it('defaults to the last four weeks up to today', () => {
    const { from, to } = defaultRange();
    expect(to).toBe(today());
    expect(rangeDays(from, to)).toBe(28);
  });

  it('counts and lists the days of a range', () => {
    expect(rangeDays('2026-11-01', '2026-11-30')).toBe(30);
    expect(rangeDays('2026-11-02', '2026-11-01')).toBe(0);
    expect(rangeDays('nonsense', '2026-11-01')).toBe(0);
    expect(datesOf('2026-10-30', '2026-11-02')).toEqual([
      '2026-10-30',
      '2026-10-31',
      '2026-11-01',
      '2026-11-02',
    ]);
  });

  it('computes the occupancy in percent', () => {
    expect(occupancy(3, 12)).toBe(25);
    expect(occupancy(0, 0)).toBeNull();
  });

  it('sums the occupancy per floor plan and of all days', () => {
    const days = [
      day('2026-11-09', 'hq', 6, 20),
      day('2026-11-09', 'annex', 1, 4),
      day('2026-11-10', 'hq', 14, 20),
      day('2026-11-10', 'annex', 0, 0),
    ];

    expect(floorPlanOccupancy(days)).toEqual([
      {
        floorPlanId: 'hq',
        name: 'HQ',
        color: FLOOR_PLAN_COLORS[0],
        bookedSlots: 20,
        bookableSlots: 40,
        occupancy: 50,
      },
      {
        floorPlanId: 'annex',
        name: 'ANNEX',
        color: FLOOR_PLAN_COLORS[1],
        bookedSlots: 1,
        bookableSlots: 4,
        occupancy: 25,
      },
    ]);
    expect(totalOccupancy(days)).toBe(47.72727272727273);
    expect(totalOccupancy([])).toBeNull();
  });

  it('draws a line per floor plan, interrupted on days without bookable slots', () => {
    const days = [
      day('2026-11-09', 'hq', 5, 10),
      day('2026-11-10', 'hq', 0, 0),
    ];

    const [hq] = occupancySeries(days, floorPlanOccupancy(days));

    expect(hq.label).toBe('HQ');
    expect(hq.data.map(point => point.y)).toEqual([50, null]);
  });

  it('groups the presence report by person and date', () => {
    const [row] = presenceRows(
      {
        from: '2026-11-09',
        to: '2026-11-10',
        persons: [
          {
            person: { id: 'anna', firstName: 'Anna', lastName: 'Schmidt' },
            entries: [
              {
                date: '2026-11-09',
                slot: 'MORNING',
                floorPlanName: 'HQ',
                deskNumber: 'A-1',
              },
              {
                date: '2026-11-09',
                slot: 'AFTERNOON',
                floorPlanName: 'HQ',
                deskNumber: 'A-2',
              },
              {
                date: '2026-11-10',
                slot: 'FULL_DAY',
                floorPlanName: 'HQ',
                deskNumber: 'A-1',
              },
            ],
          },
        ],
      },
      person => person.firstName
    );

    expect(row.name).toBe('Anna');
    expect(row.slots).toBe(4);
    expect(
      row.byDate.get('2026-11-09')?.map(entry => entry.deskNumber)
    ).toEqual(['A-1', 'A-2']);
  });
});

describe('room analytics', () => {
  it('counts quarter hours as hours', () => {
    expect(hoursOf(6)).toBe(1.5);
    const [series] = weekdaySeries(
      [{ weekday: 'MONDAY', bookedSlots: 8, bookableSlots: 40 }],
      'Booked hours',
      true
    );
    expect(series.data[0]).toEqual({ x: 0, y: 2 });
  });

  it('sums the hours of room bookings per person', () => {
    const [row] = presenceRows(
      {
        from: '2026-11-09',
        to: '2026-11-10',
        persons: [
          {
            person: { id: 'anna', firstName: 'Anna' },
            entries: [
              {
                date: '2026-11-09',
                slot: 'MORNING',
                startTime: '09:00:00',
                endTime: '10:30:00',
                floorPlanName: 'Annex',
                deskNumber: 'R-1',
              },
              {
                date: '2026-11-10',
                slot: 'AFTERNOON',
                startTime: '14:00:00',
                endTime: '15:00:00',
                floorPlanName: 'Annex',
                deskNumber: 'R-1',
              },
            ],
          },
        ],
      },
      person => person.firstName
    );

    expect(row.hours).toBe(2.5);
    expect(row.slots).toBe(2);
  });
});
