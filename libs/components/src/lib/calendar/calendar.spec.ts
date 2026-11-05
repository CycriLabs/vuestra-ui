import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { Calendar, CalendarDay } from './calendar';
import { calendarWeeks, firstDayOfWeek, isoDate } from './utils';

@Component({
  imports: [Calendar, CalendarDay],
  template: `
    <vx-calendar
      [locale]="locale()"
      [today]="today"
      [(month)]="month"
      (daySelect)="selected.push($event)"
    >
      <span
        *vxCalendarDay="let day; date as date; inMonth as inMonth"
        data-test="entry"
        [attr.data-in-month]="inMonth"
      >
        {{ entries[date] }}
      </span>
    </vx-calendar>
  `,
})
class Host {
  readonly locale = signal<string | null>('de-DE');
  readonly today = new Date(2026, 9, 26);
  readonly month = signal(new Date(2026, 9, 15));
  readonly entries: Record<string, string> = {
    '2026-10-01': 'Earnings A',
    '2026-11-02': 'Earnings B',
  };
  readonly selected: Date[] = [];
}

describe('Calendar', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [provideL10n({ langToLocaleMapping: { en: 'en-US' } })],
    });
  });

  async function create() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const query = (name: string) =>
      element.querySelector<HTMLElement>(`[data-test="${name}"]`);
    const queryAll = (name: string) =>
      Array.from(
        element.querySelectorAll<HTMLElement>(`[data-test="${name}"]`)
      );
    const day = (date: string) =>
      element.querySelector<HTMLElement>(`[data-date="${date}"]`);
    return { fixture, host: fixture.componentInstance, query, queryAll, day };
  }

  it('should show the weeks of the month starting on Monday in Germany', async () => {
    const { query, queryAll } = await create();

    expect(query('title')?.textContent?.trim()).toBe('Oktober 2026');
    expect(
      queryAll('weekday').map(day => day.getAttribute('aria-label'))
    ).toEqual([
      'Montag',
      'Dienstag',
      'Mittwoch',
      'Donnerstag',
      'Freitag',
      'Samstag',
      'Sonntag',
    ]);
    expect(queryAll('week').length).toBe(5);
    // October 1st 2026 is a Thursday
    expect(queryAll('day')[0].dataset['date']).toBe('2026-09-28');
    expect(queryAll('day').at(-1)?.dataset['date']).toBe('2026-11-01');
  });

  it('should start the weeks on Sunday in the US', async () => {
    const { fixture, host, query, queryAll } = await create();
    host.locale.set('en-US');
    await fixture.whenStable();

    expect(query('title')?.textContent?.trim()).toBe('October 2026');
    expect(queryAll('weekday')[0].getAttribute('aria-label')).toBe('Sunday');
    expect(queryAll('day')[0].dataset['date']).toBe('2026-09-27');
  });

  it('should use the locale of the app by default', async () => {
    const { fixture, host, query } = await create();
    host.locale.set(null);
    await fixture.whenStable();

    expect(query('title')?.textContent?.trim()).toBe('October 2026');
  });

  it('should highlight today and the days outside the month', async () => {
    const { day } = await create();

    expect(
      day('2026-10-26')?.querySelector('button')?.getAttribute('aria-current')
    ).toBe('date');
    expect(
      day('2026-10-27')?.querySelector('button')?.getAttribute('aria-current')
    ).toBeNull();
    expect(day('2026-09-28')?.classList).toContain('text-muted-foreground');
    expect(day('2026-10-01')?.classList).not.toContain('text-muted-foreground');
  });

  it('should render the content of each day', async () => {
    const { day } = await create();

    expect(day('2026-10-01')?.textContent).toContain('Earnings A');
    expect(
      day('2026-10-01')
        ?.querySelector('[data-test="entry"]')
        ?.getAttribute('data-in-month')
    ).toBe('true');
    expect(
      day('2026-09-28')
        ?.querySelector('[data-test="entry"]')
        ?.getAttribute('data-in-month')
    ).toBe('false');
  });

  it('should navigate to the previous, next and current month', async () => {
    const { fixture, host, query, day } = await create();

    query('next')?.click();
    await fixture.whenStable();
    expect(host.month()).toEqual(new Date(2026, 10, 1));
    expect(query('title')?.textContent?.trim()).toBe('November 2026');
    expect(day('2026-11-02')?.textContent).toContain('Earnings B');

    query('previous')?.click();
    query('previous')?.click();
    await fixture.whenStable();
    expect(host.month()).toEqual(new Date(2026, 8, 1));

    query('today')?.click();
    await fixture.whenStable();
    expect(host.month()).toEqual(new Date(2026, 9, 1));
  });

  it('should select a clicked day', async () => {
    const { fixture, host, day } = await create();

    day('2026-10-14')?.querySelector('button')?.click();
    await fixture.whenStable();

    expect(host.selected).toEqual([new Date(2026, 9, 14)]);
    expect(day('2026-10-14')?.getAttribute('aria-selected')).toBe('true');
    expect(day('2026-10-15')?.getAttribute('aria-selected')).toBe('false');
  });
});

describe('calendar utils', () => {
  it('should read the first day of the week of a locale', () => {
    expect(firstDayOfWeek('de-DE')).toBe(1);
    expect(firstDayOfWeek('en-GB')).toBe(1);
    expect(firstDayOfWeek('en-US')).toBe(7);
    expect(firstDayOfWeek('not a locale')).toBe(1);
  });

  it('should build full weeks around a month', () => {
    // February 2027 starts on a Monday and has exactly four weeks
    const weeks = calendarWeeks(new Date(2027, 1, 10), 1);

    expect(weeks.length).toBe(4);
    expect(isoDate(weeks[0][0])).toBe('2027-02-01');
    expect(isoDate(weeks[3][6])).toBe('2027-02-28');
  });

  it('should start the weeks on the given day', () => {
    // March 2026 starts on a Sunday
    const mondays = calendarWeeks(new Date(2026, 2, 1), 1);
    const sundays = calendarWeeks(new Date(2026, 2, 1), 7);

    expect(mondays.length).toBe(6);
    expect(isoDate(mondays[0][0])).toBe('2026-02-23');
    expect(sundays.length).toBe(5);
    expect(isoDate(sundays[0][0])).toBe('2026-03-01');
  });
});
