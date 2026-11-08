import { DeskAvailabilityDto } from '@vuestra/persons/api';
import {
  exceedsCapacity,
  isRangeFree,
  proposedRange,
  rangeLabel,
  rangeProblem,
  rangesOverlap,
  timelineRows,
  timelineTicks,
} from './room-timeline-model';

function room(
  number: string,
  bookings: [string, string, boolean?][] = [],
  changes: Partial<DeskAvailabilityDto> = {}
): DeskAvailabilityDto {
  return {
    deskId: `desk-${number}`,
    markerId: `marker-${number}`,
    number,
    type: 'MEETING_ROOM',
    capacity: 6,
    active: true,
    bookings: bookings.map(([startTime, endTime, mine], i) => ({
      id: `${number}-${i}`,
      slot: 'MORNING',
      startTime: `${startTime}:00`,
      endTime: `${endTime}:00`,
      mine: !!mine,
    })),
    ...changes,
  };
}

describe('room timeline model', () => {
  it('treats ranges as half-open', () => {
    expect(rangesOverlap('09:00', '10:00', '10:00', '11:00')).toBe(false);
    expect(rangesOverlap('09:00', '10:15', '10:00', '11:00')).toBe(true);
    expect(rangesOverlap('09:00', '12:00', '10:00', '11:00')).toBe(true);
  });

  it('positions the bookings of the rooms by number in the opening hours', () => {
    const rows = timelineRows(
      [room('R-10'), room('R-2', [['10:00', '12:00']])],
      '08:00:00',
      '18:00:00'
    );

    expect(rows.map(row => row.room.number)).toEqual(['R-2', 'R-10']);
    expect(rows[0].bookings).toEqual([
      expect.objectContaining({
        startTime: '10:00',
        endTime: '12:00',
        left: 20,
        width: 20,
      }),
    ]);
  });

  it('offers the free hours from their first free time', () => {
    const [row] = timelineRows(
      [room('R-1', [['09:00', '10:30']])],
      '08:00',
      '12:00'
    );

    expect(row.cells.map(cell => cell.startTime)).toEqual([
      '08:00',
      '10:30',
      '11:00',
    ]);
    expect(row.cells[1]).toEqual(
      expect.objectContaining({ left: 50, width: 25 })
    );
  });

  it('offers no free hours of inactive or restricted rooms', () => {
    const rows = timelineRows(
      [
        room('R-1', [], { active: false }),
        room('R-2', [], { restricted: true }),
      ],
      '08:00',
      '12:00'
    );

    expect(rows.every(row => row.cells.length === 0)).toBe(true);
  });

  it('marks the full hours of the opening hours', () => {
    expect(timelineTicks('07:30', '10:00')).toEqual([
      { time: '08:00', left: 20 },
      { time: '09:00', left: 60 },
    ]);
  });

  it('proposes an hour, shortened to the next booking and the closing time', () => {
    const busy = room('R-1', [['10:30', '11:00']]);

    expect(proposedRange(busy, '08:00', '18:00', 480)).toEqual({
      startTime: '08:00',
      endTime: '09:00',
    });
    expect(proposedRange(busy, '10:00', '18:00', 480)).toEqual({
      startTime: '10:00',
      endTime: '10:30',
    });
    expect(proposedRange(busy, '17:30', '18:00', 480)).toEqual({
      startTime: '17:30',
      endTime: '18:00',
    });
    expect(proposedRange(busy, '12:00', '18:00', 30)).toEqual({
      startTime: '12:00',
      endTime: '12:30',
    });
  });

  it('checks ranges before saving', () => {
    const busy = room('R-1', [['10:00', '11:00']]);
    const range = (startTime: string, endTime: string) => ({
      startTime,
      endTime,
    });

    expect(rangeProblem(range('10:00', '09:00'), 480, busy)).toBe('order');
    expect(rangeProblem(range('09:00', '09:00'), 480, busy)).toBe('order');
    expect(rangeProblem(range('08:00', '13:00'), 240, busy)).toBe('duration');
    expect(rangeProblem(range('09:30', '10:30'), 480, busy)).toBe('overlap');
    // the booking being changed does not block itself
    expect(rangeProblem(range('09:30', '10:30'), 480, busy, 'R-1-0')).toBe(
      null
    );
    // other days are checked by the backend
    expect(rangeProblem(range('09:30', '10:30'), 480, null)).toBe(null);
    expect(isRangeFree(busy, range('11:00', '12:00'))).toBe(true);
  });

  it('counts the booker towards the capacity', () => {
    expect(exceedsCapacity(5, 6)).toBe(false);
    expect(exceedsCapacity(6, 6)).toBe(true);
    expect(exceedsCapacity(20, null)).toBe(false);
  });

  it('labels ranges without seconds', () => {
    expect(rangeLabel('09:00:00', '10:30:00')).toBe('09:00–10:30');
  });
});
