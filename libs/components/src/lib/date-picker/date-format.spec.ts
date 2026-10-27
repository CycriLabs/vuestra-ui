import {
  dayPeriods,
  formatDate,
  formatPattern,
  parseDate,
  toLatinDigits,
  usesTwelveHours,
} from './date-format';

describe('date format', () => {
  const date = new Date(2026, 9, 7, 15, 5);

  it('should format numerically in the order of the locale', () => {
    expect(formatDate(date, 'date', 'de-DE')).toBe('07.10.2026');
    expect(formatDate(date, 'date', 'en-US')).toBe('10/07/2026');
    expect(formatDate(date, 'month', 'de-DE')).toBe('10/2026');
    expect(formatDate(date, 'year', 'en-US')).toBe('2026');
    expect(formatDate(date, 'time', 'de-DE')).toBe('15:05');
    expect(formatDate(null, 'date', 'de-DE')).toBe('');
  });

  it('should describe the format as a placeholder', () => {
    expect(formatPattern('date', 'de-DE')).toBe('DD.MM.YYYY');
    expect(formatPattern('date', 'en-US')).toBe('MM/DD/YYYY');
    expect(formatPattern('time', 'de-DE')).toBe('hh:mm');
  });

  it('should parse dates in the order of the locale', () => {
    expect(parseDate('07.10.2026', 'date', 'de-DE')).toEqual(
      new Date(2026, 9, 7)
    );
    expect(parseDate('7.10.26', 'date', 'de-DE')).toEqual(new Date(2026, 9, 7));
    expect(parseDate('10/7/2026', 'date', 'en-US')).toEqual(
      new Date(2026, 9, 7)
    );
    expect(parseDate('2026-10-07', 'date', 'en-US')).toEqual(
      new Date(2026, 9, 7)
    );
  });

  it('should round trip all modes', () => {
    for (const locale of ['de-DE', 'en-US', 'en-GB', 'ja-JP']) {
      expect(
        parseDate(formatDate(date, 'datetime', locale), 'datetime', locale)
      ).toEqual(date);
      expect(
        parseDate(formatDate(date, 'month', locale), 'month', locale)
      ).toEqual(new Date(2026, 9, 1));
      expect(
        parseDate(formatDate(date, 'year', locale), 'year', locale)
      ).toEqual(new Date(2026, 0, 1));
    }
  });

  it('should parse times on the day of the reference', () => {
    const reference = new Date(2026, 9, 7);

    expect(parseDate('15:05', 'time', 'de-DE', reference)).toEqual(date);
    expect(parseDate('3:05 PM', 'time', 'en-US', reference)).toEqual(date);
    expect(parseDate('12:00 am', 'time', 'en-US', reference)).toEqual(
      reference
    );
    expect(parseDate('9', 'time', 'de-DE', reference)).toEqual(
      new Date(2026, 9, 7, 9)
    );
  });

  it('should return null for empty and undefined for invalid text', () => {
    expect(parseDate('  ', 'date', 'de-DE')).toBeNull();
    expect(parseDate('31.02.2026', 'date', 'de-DE')).toBeUndefined();
    expect(parseDate('07.10', 'date', 'de-DE')).toBeUndefined();
    expect(parseDate('1.2.3.4', 'date', 'de-DE')).toBeUndefined();
    expect(parseDate('abc', 'date', 'de-DE')).toBeUndefined();
    expect(parseDate('25:00', 'time', 'de-DE')).toBeUndefined();
    expect(parseDate('13:00 PM', 'time', 'en-US')).toBeUndefined();
  });

  it('should use the Gregorian calendar and the digits 0-9 in all locales', () => {
    expect(formatDate(date, 'date', 'ar-EG')).toMatch(/^07.*10.*2026$/);
    expect(formatDate(date, 'date', 'th-TH')).toBe('07/10/2026');
    expect(formatDate(date, 'date', 'fa-IR')).toMatch(/^2026.*10.*07$/);
    for (const locale of ['ar-EG', 'fa-IR', 'th-TH', 'hi-IN', 'he-IL']) {
      expect(
        parseDate(formatDate(date, 'datetime', locale), 'datetime', locale)
      ).toEqual(date);
    }
  });

  it('should parse the digits of other scripts', () => {
    expect(toLatinDigits('٠٧/١٠/٢٠٢٦ ۱۵ ०७')).toBe('07/10/2026 15 07');
    expect(parseDate('٠٧/١٠/٢٠٢٦', 'date', 'ar-EG')).toEqual(
      new Date(2026, 9, 7)
    );
    expect(parseDate('۲۰۲۶/۱۰/۰۷', 'date', 'fa-IR')).toEqual(
      new Date(2026, 9, 7)
    );
  });

  it('should know whether a locale uses 12 hours and its day periods', () => {
    expect(usesTwelveHours('en-US')).toBe(true);
    expect(usesTwelveHours('de-DE')).toBe(false);
    expect(dayPeriods('en-US')).toEqual({ am: 'AM', pm: 'PM' });
  });
});
