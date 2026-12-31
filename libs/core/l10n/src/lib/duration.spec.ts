import { formatDuration } from './duration';

describe('formatDuration', () => {
  it.each([
    [0, '0 ms'],
    [850, '850 ms'],
    [999.6, '1000 ms'],
    [1_000, '1 s'],
    [12_400, '12 s'],
    [65_000, '1 min 5 s'],
    [120_000, '2 min'],
    [3_720_000, '1 h 2 min'],
    [3_600_500, '1 h'],
    [3_605_000, '1 h'],
    [183_600_000, '2 d 3 h'],
  ])('formats %d ms as "%s"', (millis, text) => {
    expect(formatDuration(millis)).toBe(text);
  });

  it('is empty without a duration', () => {
    expect(formatDuration(null)).toBe('');
    expect(formatDuration(undefined)).toBe('');
  });
});
