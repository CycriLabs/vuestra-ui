import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { DatePickerCalendar } from './date-picker-calendar';
import { CalendarView, DateFilter, DateRange } from './date-utils';

@Component({
  imports: [DatePickerCalendar],
  template: `
    <vx-date-picker-calendar
      locale="de-DE"
      [dateFilter]="dateFilter()"
      [max]="max()"
      [min]="min()"
      [pickView]="pickView()"
      [selectionMode]="selectionMode()"
      [startAt]="startAt"
      [today]="today"
      [(range)]="range"
      [(selected)]="selected"
      (selectionDone)="done = done + 1"
    />
  `,
})
class Host {
  readonly today = new Date(2026, 9, 26);
  readonly startAt = new Date(2026, 9, 15);
  readonly selectionMode = signal<'single' | 'range'>('single');
  readonly pickView = signal<CalendarView>('day');
  readonly min = signal<Date | null>(null);
  readonly max = signal<Date | null>(null);
  readonly dateFilter = signal<DateFilter | null>(null);
  readonly selected = signal<Date | null>(null);
  readonly range = signal<DateRange | null>(null);
  done = 0;
}

describe('DatePickerCalendar', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [provideL10n({ langToLocaleMapping: { en: 'en-US' } })],
    });
  });

  async function create(setup?: (host: Host) => void) {
    const fixture = TestBed.createComponent(Host);
    setup?.(fixture.componentInstance);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    document.body.appendChild(element);
    const query = (name: string) =>
      element.querySelector(`[data-test="${name}"]`) as HTMLElement;
    const cell = (key: string) =>
      element.querySelector(`[data-date="${key}"]`) as HTMLElement;
    const active = () =>
      element.querySelector('[role="gridcell"][tabindex="0"]') as HTMLElement;
    const keydown = async (key: string, init: KeyboardEventInit = {}) => {
      active().dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true, ...init })
      );
      await fixture.whenStable();
    };
    const click = async (target: HTMLElement) => {
      target.click();
      await fixture.whenStable();
    };
    return {
      fixture,
      host: fixture.componentInstance,
      query,
      cell,
      active,
      keydown,
      click,
    };
  }

  it('should show the month of startAt with today and the weekdays of the locale', async () => {
    const { query, cell, active } = await create();

    expect(query('period-label').textContent?.trim()).toBe('Oktober 2026');
    expect(query('weekday').getAttribute('aria-label')).toBe('Montag');
    expect(cell('2026-10-26').getAttribute('aria-current')).toBe('date');
    expect(cell('2026-10-26').getAttribute('aria-label')).toBe(
      'Montag, 26. Oktober 2026'
    );
    expect(active().dataset['date']).toBe('2026-10-15');
  });

  it('should pick a day with a click', async () => {
    const { host, cell, click } = await create();

    await click(cell('2026-10-20'));

    expect(host.selected()).toEqual(new Date(2026, 9, 20));
    expect(host.done).toBe(1);
    expect(cell('2026-10-20').getAttribute('aria-selected')).toBe('true');
  });

  it('should mirror the left and right arrows right to left', async () => {
    document.documentElement.setAttribute('dir', 'rtl');
    try {
      const { active, keydown } = await create();

      await keydown('ArrowLeft');
      expect(active().dataset['date']).toBe('2026-10-16');
      await keydown('ArrowRight');
      await keydown('ArrowRight');
      expect(active().dataset['date']).toBe('2026-10-14');
    } finally {
      document.documentElement.removeAttribute('dir');
    }
  });

  it('should move the focus with the keyboard and pick with Enter', async () => {
    const { host, active, keydown, query } = await create();

    await keydown('ArrowRight');
    expect(active().dataset['date']).toBe('2026-10-16');
    expect(document.activeElement).toBe(active());

    await keydown('ArrowDown');
    expect(active().dataset['date']).toBe('2026-10-23');

    await keydown('Home');
    expect(active().dataset['date']).toBe('2026-10-19');

    await keydown('End');
    expect(active().dataset['date']).toBe('2026-10-25');

    await keydown('PageDown');
    expect(active().dataset['date']).toBe('2026-11-25');
    expect(query('period-label').textContent?.trim()).toBe('November 2026');

    await keydown('PageUp', { shiftKey: true });
    expect(active().dataset['date']).toBe('2025-11-25');

    await keydown('Enter');
    expect(host.selected()).toEqual(new Date(2025, 10, 25));
  });

  it('should not pick disabled days and keep the focus within min and max', async () => {
    const { host, cell, click, active, keydown } = await create(host => {
      host.min.set(new Date(2026, 9, 10));
      host.max.set(new Date(2026, 9, 20));
      host.dateFilter.set(date => date.getDay() !== 0);
    });

    expect(cell('2026-10-09').getAttribute('aria-disabled')).toBe('true');
    expect(cell('2026-10-18').getAttribute('aria-disabled')).toBe('true');
    await click(cell('2026-10-18'));
    expect(host.selected()).toBeNull();

    await keydown('PageDown');
    expect(active().dataset['date']).toBe('2026-10-20');
  });

  it('should drill down from the year to the month and day view', async () => {
    const { host, query, cell, click } = await create();

    await click(query('period'));
    expect(query('grid').dataset['view']).toBe('month');
    await click(query('period'));
    expect(query('grid').dataset['view']).toBe('year');
    expect(query('period-label').textContent?.trim()).toBe('2016 – 2039');

    await click(cell('2030'));
    expect(query('grid').dataset['view']).toBe('month');
    await click(cell('2030-03'));
    expect(query('grid').dataset['view']).toBe('day');
    expect(query('period-label').textContent?.trim()).toBe('März 2030');
    expect(host.selected()).toBeNull();
  });

  it('should pick a month in the month view', async () => {
    const { host, query, cell, click, keydown } = await create(host =>
      host.pickView.set('month')
    );

    expect(query('grid').dataset['view']).toBe('month');
    await click(cell('2026-03'));
    expect(host.selected()).toEqual(new Date(2026, 2, 1));

    await keydown('ArrowDown');
    await keydown(' ');
    expect(host.selected()).toEqual(new Date(2026, 6, 1));
  });

  it('should pick a range with two clicks', async () => {
    const { host, cell, click } = await create(host =>
      host.selectionMode.set('range')
    );

    await click(cell('2026-10-12'));
    expect(host.range()).toEqual({ start: new Date(2026, 9, 12), end: null });
    expect(host.done).toBe(0);

    // an earlier day restarts the range
    await click(cell('2026-10-05'));
    expect(host.range()).toEqual({ start: new Date(2026, 9, 5), end: null });

    await click(cell('2026-10-08'));
    expect(host.range()).toEqual({
      start: new Date(2026, 9, 5),
      end: new Date(2026, 9, 8),
    });
    expect(host.done).toBe(1);
    expect(cell('2026-10-06').getAttribute('aria-selected')).toBe('true');
    expect(cell('2026-10-09').getAttribute('aria-selected')).toBe('false');
  });

  it('should disable navigation beyond min and max', async () => {
    const { query } = await create(host => {
      host.min.set(new Date(2026, 9, 1));
      host.max.set(new Date(2026, 10, 5));
    });

    expect(query('previous').hasAttribute('disabled')).toBe(true);
    expect(query('next').hasAttribute('disabled')).toBe(false);
  });
});
