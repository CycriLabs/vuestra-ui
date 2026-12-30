import { expiresIn, parseDate } from './note-meta';

describe('expiresIn', () => {
  it('should return a point in time with an offset', () => {
    const now = new Date('2026-12-25T23:30:00Z');

    expect(expiresIn(1, now)).toBe('2026-12-26T00:30:00.000Z');
    expect(parseDate(expiresIn(24, now))).toEqual(
      new Date('2026-12-26T23:30:00Z')
    );
  });
});
