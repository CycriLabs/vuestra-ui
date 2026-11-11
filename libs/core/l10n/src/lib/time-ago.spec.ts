import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleService } from '@jsverse/transloco-locale';
import { provideL10n } from './providers';
import { formatTimeAgo, TimeAgoPipe } from './time-ago';

describe('formatTimeAgo', () => {
  const now = new Date(2026, 10, 11, 15, 30);
  const ago = (value: Date | string) => formatTimeAgo(value, 'en-US', now);

  it('names the moment, minutes and hours of today', () => {
    expect(ago(new Date(2026, 10, 11, 15, 29, 40))).toBe('now');
    expect(ago(new Date(2026, 10, 11, 15, 25))).toBe('5 minutes ago');
    expect(ago(new Date(2026, 10, 11, 12, 0))).toBe('3 hours ago');
  });

  it('counts calendar days, weeks, months and years', () => {
    expect(ago(new Date(2026, 10, 10, 23, 0))).toBe('yesterday');
    expect(ago('2026-11-08')).toBe('3 days ago');
    expect(ago('2026-11-01')).toBe('last week');
    expect(ago('2026-10-20')).toBe('3 weeks ago');
    expect(ago('2026-09-15')).toBe('2 months ago');
    expect(ago('2025-06-01')).toBe('last year');
  });

  it('formats future dates', () => {
    expect(ago('2026-11-12')).toBe('tomorrow');
    expect(ago('2026-11-14')).toBe('in 3 days');
  });

  it('uses the words of the locale', () => {
    expect(formatTimeAgo('2026-11-10', 'de-DE', now)).toBe('gestern');
  });
});

describe('TimeAgoPipe', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule.forRoot({ langs: {} })],
      providers: [provideL10n({ langToLocaleMapping: { en: 'de-DE' } })],
    });
  });

  const pipe = () => TestBed.runInInjectionContext(() => new TimeAgoPipe());

  it('formats in the active locale', () => {
    const now = new Date(2026, 10, 11, 15, 30);
    expect(pipe().transform('2026-11-10', now)).toBe('gestern');

    TestBed.inject(TranslocoLocaleService).setLocale('en-US');
    expect(pipe().transform('2026-11-10', now)).toBe('yesterday');
  });

  it('renders nullish values as an empty string', () => {
    expect(pipe().transform(null)).toBe('');
    expect(pipe().transform(undefined)).toBe('');
  });
});
