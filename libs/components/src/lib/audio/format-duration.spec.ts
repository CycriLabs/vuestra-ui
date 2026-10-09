import { formatDuration } from './format-duration';

describe('formatDuration', () => {
  it.each([
    [0, '0:00'],
    [5, '0:05'],
    [65, '1:05'],
    [600, '10:00'],
    [3599, '59:59'],
  ])('formats %s seconds as m:ss (%s)', (seconds, expected) => {
    expect(formatDuration(seconds)).toBe(expected);
  });

  it.each([
    [3600, '1:00:00'],
    [3725, '1:02:05'],
    [36000, '10:00:00'],
  ])('formats %s seconds as h:mm:ss (%s)', (seconds, expected) => {
    expect(formatDuration(seconds)).toBe(expected);
  });

  it('drops fractions of a second', () => {
    expect(formatDuration(59.9)).toBe('0:59');
  });

  it('treats negative values as zero', () => {
    expect(formatDuration(-3)).toBe('0:00');
  });
});
