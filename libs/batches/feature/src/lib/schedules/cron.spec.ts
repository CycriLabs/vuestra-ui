import {
  buildCron,
  DEFAULT_TIMING,
  describeCron,
  detectTiming,
  hasQuartzFields,
} from './cron';

describe('buildCron', () => {
  it.each([
    [{ preset: 'every-5-minutes' }, '0 0/5 * * * ?'],
    [{ preset: 'every-15-minutes' }, '0 0/15 * * * ?'],
    [{ preset: 'hourly' }, '0 0 * * * ?'],
    [{ preset: 'daily', time: '17:30' }, '0 30 17 * * ?'],
    [{ preset: 'weekly', time: '08:05', weekday: 'FRI' }, '0 5 8 ? * FRI'],
    [{ preset: 'monthly', time: '06:00', dayOfMonth: 15 }, '0 0 6 15 * ?'],
    [{ preset: 'custom' }, null],
  ] as const)('builds %o as %s', (timing, cron) => {
    expect(buildCron({ ...DEFAULT_TIMING, ...timing })).toBe(cron);
  });
});

describe('detectTiming', () => {
  it.each([
    '0 0/5 * * * ?',
    '0 0/15 * * * ?',
    '0 0 * * * ?',
    '0 30 17 * * ?',
    '0 5 8 ? * FRI',
    '0 0 6 15 * ?',
  ])('detects the preset of %s', cron => {
    expect(buildCron(detectTiming(cron))).toBe(cron);
  });

  it('treats other expressions as custom', () => {
    expect(detectTiming('0 0 17 ? * MON-FRI').preset).toBe('custom');
    expect(detectTiming('0 0 6 31 * ?').preset).toBe('custom');
  });

  it('reads the time with leading zeros', () => {
    expect(detectTiming('0 5 8 * * ?')).toEqual({
      ...DEFAULT_TIMING,
      preset: 'daily',
      time: '08:05',
    });
  });
});

describe('hasQuartzFields', () => {
  it('accepts 6 or 7 fields', () => {
    expect(hasQuartzFields('0 0 17 ? * MON-FRI')).toBe(true);
    expect(hasQuartzFields('0 0 17 ? * MON-FRI 2027')).toBe(true);
    expect(hasQuartzFields('0 17 * * 1-5')).toBe(false);
  });
});

describe('describeCron', () => {
  it('describes a Quartz expression in the language', () => {
    expect(describeCron('0 0 17 ? * MON-FRI', 'en')).toBe(
      'At 05:00 PM, Monday through Friday'
    );
    expect(describeCron('0 0 17 ? * MON-FRI', 'de')).toBe(
      'Um 17:00, Montag bis Freitag'
    );
    expect(describeCron('0 0/15 * * * ?', 'en')).toBe('Every 15 minutes');
  });

  it('describes nothing it cannot read', () => {
    expect(describeCron('0 17 * * 1-5', 'en')).toBeNull();
    expect(describeCron('0 0 25 * * ?', 'en')).toBeNull();
  });
});
