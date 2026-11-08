import {
  extent,
  includeZero,
  linearScale,
  linearTicks,
  niceDomain,
  niceStep,
  padDegenerate,
  timeTicks,
} from './chart-scale';

describe('chart scale', () => {
  describe('extent', () => {
    it('returns the smallest and largest finite value', () => {
      expect(extent([3, -1, NaN, 7, Infinity])).toEqual({ min: -1, max: 7 });
    });

    it('returns null without values', () => {
      expect(extent([])).toBeNull();
    });

    it('handles more values than fit on the call stack', () => {
      const values = Array.from({ length: 500_000 }, (_, i) => i);
      expect(extent(values)).toEqual({ min: 0, max: 499_999 });
    });
  });

  it('pads empty domains only', () => {
    expect(padDegenerate({ min: 5, max: 5 }, 1)).toEqual({ min: 4, max: 6 });
    expect(padDegenerate({ min: 1, max: 5 }, 1)).toEqual({ min: 1, max: 5 });
  });

  it('extends domains to include zero', () => {
    expect(includeZero({ min: 5, max: 10 })).toEqual({ min: 0, max: 10 });
    expect(includeZero({ min: -5, max: -1 })).toEqual({ min: -5, max: 0 });
  });

  describe('linearScale', () => {
    it('maps the domain onto the range and back', () => {
      const { scale, invert } = linearScale({ min: 0, max: 10 }, [100, 0]);
      expect(scale(0)).toBe(100);
      expect(scale(10)).toBe(0);
      expect(scale(2.5)).toBe(75);
      expect(invert(75)).toBe(2.5);
    });

    it('does not produce NaN for empty domains or ranges', () => {
      const { scale, invert } = linearScale({ min: 5, max: 5 }, [0, 0]);
      expect(scale(5)).toBe(0);
      expect(invert(0)).toBe(5);
    });
  });

  it('picks steps of 1, 2 or 5 times a power of ten', () => {
    expect(niceStep(100, 10)).toBe(10);
    expect(niceStep(12345, 10)).toBe(1000);
    expect(niceStep(1, 5)).toBe(0.2);
    expect(niceStep(0, 5)).toBe(0);
  });

  it('extends domains to nice steps', () => {
    expect(niceDomain({ min: 0, max: 12345 }, 5)).toEqual({
      min: 0,
      max: 14000,
    });
    expect(niceDomain({ min: -0.13, max: 0.98 }, 5)).toEqual({
      min: -0.2,
      max: 1,
    });
  });

  describe('linearTicks', () => {
    it('returns nicely rounded ticks within the domain', () => {
      expect(linearTicks({ min: 0, max: 12345 }, 5)).toEqual([
        0, 2000, 4000, 6000, 8000, 10000, 12000,
      ]);
      expect(linearTicks({ min: 0.1, max: 0.5 }, 4)).toEqual([
        0.1, 0.2, 0.3, 0.4, 0.5,
      ]);
    });

    it('returns a single tick for empty domains', () => {
      expect(linearTicks({ min: 3, max: 3 }, 5)).toEqual([3]);
    });
  });

  describe('timeTicks', () => {
    const local = (...args: [number, number, number, number?, number?]) =>
      new Date(...args).getTime();

    it('aligns hourly ticks to full hours', () => {
      const ticks = timeTicks(
        { min: local(2026, 0, 1, 8, 20), max: local(2026, 0, 1, 13, 40) },
        5
      );
      expect(ticks).toEqual([9, 10, 11, 12, 13].map(h => local(2026, 0, 1, h)));
    });

    it('aligns daily ticks to midnight', () => {
      const ticks = timeTicks(
        { min: local(2026, 0, 1, 12), max: local(2026, 0, 5, 12) },
        4
      );
      expect(ticks).toEqual([2, 3, 4, 5].map(d => local(2026, 0, d)));
    });

    it('keeps ticks at least the minimum interval apart', () => {
      const ticks = timeTicks(
        { min: local(2026, 0, 1), max: local(2026, 0, 3) },
        8,
        24 * 60 * 60 * 1000
      );
      expect(ticks).toEqual([1, 2, 3].map(d => local(2026, 0, d)));
    });

    it('aligns monthly ticks to the first day of the month', () => {
      const ticks = timeTicks(
        { min: local(2026, 0, 15), max: local(2026, 11, 31) },
        4
      );
      expect(ticks).toEqual([3, 6, 9].map(m => local(2026, m, 1)));
    });

    it('aligns yearly ticks to January 1st', () => {
      const ticks = timeTicks(
        { min: local(2020, 5, 1), max: local(2030, 5, 1) },
        5
      );
      expect(ticks).toEqual(
        [2022, 2024, 2026, 2028, 2030].map(y => local(y, 0, 1))
      );
    });

    it('terminates for empty domains', () => {
      const t = local(2026, 0, 1);
      expect(timeTicks({ min: t, max: t }, 5)).toEqual([t]);
    });
  });
});
