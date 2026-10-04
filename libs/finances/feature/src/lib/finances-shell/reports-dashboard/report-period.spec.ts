import {
  matchingPreset,
  netWorthInterval,
  presetPeriod,
} from './report-period';

const today = new Date(2026, 9, 4);

describe('report period', () => {
  it('computes the presets relative to today', () => {
    expect(presetPeriod('last-month', today)).toEqual({
      start: new Date(2026, 8, 1),
      end: new Date(2026, 8, 30, 23, 59, 59, 999),
    });
    expect(presetPeriod('last-12-months', today).start).toEqual(
      new Date(2025, 10, 1)
    );
    expect(presetPeriod('last-year', today)).toEqual({
      start: new Date(2025, 0, 1),
      end: new Date(2025, 11, 31),
    });
  });

  it('recognizes a preset by its days', () => {
    expect(
      matchingPreset(
        { start: new Date(2026, 0, 1), end: new Date(2026, 9, 4, 12) },
        today
      )
    ).toBe('this-year');
    expect(
      matchingPreset(
        { start: new Date(2026, 0, 2), end: new Date(2026, 9, 4) },
        today
      )
    ).toBeNull();
  });

  it('picks coarser intervals for longer periods', () => {
    const period = (days: number) => ({
      start: new Date(2026, 0, 1),
      end: new Date(2026, 0, 1 + days),
    });
    expect(netWorthInterval(period(20))).toBe('DAY');
    expect(netWorthInterval(period(60))).toBe('WEEK');
    expect(netWorthInterval(period(200))).toBe('MONTH');
  });
});
