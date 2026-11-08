import { isOverdue } from './due-date';
import { localIsoDate, parseDate, relativeDay } from './dates';

describe('dates', () => {
  const now = new Date(2026, 10, 9, 10, 30);

  it('reads a plain date as local day', () => {
    expect(localIsoDate(parseDate('2026-11-01'))).toBe('2026-11-01');
  });

  it.each([
    [new Date(2026, 10, 9, 0, 5), 'today'],
    [new Date(2026, 10, 8, 23, 59), 'yesterday'],
    [new Date(2026, 10, 7, 12), null],
    ['2026-11-09', 'today'],
  ] as const)('tells %s as %s', (value, expected) => {
    expect(relativeDay(value, now)).toBe(expected);
  });

  it.each([
    ['2026-11-08', false, true],
    ['2026-11-08', true, false],
    ['2026-11-09', false, false],
    [undefined, false, false],
  ] as const)('due %s, done %s is overdue: %s', (due, done, expected) => {
    expect(isOverdue(due, done, now)).toBe(expected);
  });
});
