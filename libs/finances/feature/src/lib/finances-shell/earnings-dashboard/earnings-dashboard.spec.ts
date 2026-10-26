import { Component, inject, input, model } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MAT_DATE_LOCALE } from '@angular/material/core';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { RadioButton, RadioGroup } from '@eam-js/components/radio-group';
import { HttpConfiguration, MODULE_CONFIGS } from '@eam-js/core/http';
import { TranslocoTestingModule } from '@eam-js/core/i18n';
import { provideL10n } from '@eam-js/core/l10n';
import { enUS } from '@eam-js/core/time';
import en from '../../../i18n/en.json';
import { EarningsDashboard } from './earnings-dashboard';
import { EarningsFilters } from './earnings-filters';

// The radio group and button import each other, which the JIT compiler of the
// tests can't resolve; the filters use these stand-ins instead.
@Component({ selector: 'vx-radio-group', template: '<ng-content />' })
class RadioGroupStub {
  readonly value = model<string | null>(null);
  readonly ariaLabelledby = input<string>();
  readonly orientation = input<string>();
}

@Component({
  selector: 'vx-radio-button',
  template: '<ng-content />',
  host: { '(click)': 'group.value.set(value())' },
})
class RadioButtonStub {
  protected readonly group = inject(RadioGroupStub);
  readonly value = input<string>();
}

describe('EarningsDashboard', () => {
  let harness: RouterTestingHarness;
  let element: HTMLElement;

  const query = (name: string) =>
    element.querySelector<HTMLElement>(`[data-test="${name}"]`);
  const queryAll = (name: string) =>
    Array.from(element.querySelectorAll<HTMLElement>(`[data-test="${name}"]`));
  const url = () => TestBed.inject(Router).url;

  async function open(path: string) {
    harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(path, EarningsDashboard);
    element = harness.routeNativeElement as HTMLElement;
    harness.detectChanges();
    await harness.fixture.whenStable();
  }

  async function stable() {
    harness.detectChanges();
    await harness.fixture.whenStable();
  }

  beforeAll(() => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = vi.fn();
        unobserve = vi.fn();
        disconnect = vi.fn();
      }
    );
  });

  afterAll(() => {
    vi.unstubAllGlobals();
  });

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: { finances: en } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideRouter([{ path: 'earnings', component: EarningsDashboard }]),
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
        { provide: MAT_DATE_LOCALE, useValue: enUS },
        HttpConfiguration,
        {
          provide: MODULE_CONFIGS,
          useValue: { moduleName: 'api', url: 'http://localhost:3333' },
          multi: true,
        },
      ],
    });
    TestBed.overrideComponent(EarningsFilters, {
      remove: { imports: [RadioGroup, RadioButton] },
      add: { imports: [RadioGroupStub, RadioButtonStub] },
    });
    await TestBed.compileComponents();
  });

  it('lists the historical and upcoming earnings', async () => {
    await open('/earnings');

    expect(element.querySelector('earnings-event-list')).not.toBeNull();
    expect(query('section-REPORTED')).not.toBeNull();
    expect(query('section-UPCOMING')).not.toBeNull();
    expect(query('last-updated')?.textContent).toContain(
      'Earnings data updated'
    );
  });

  it('shows the securities without earnings data', async () => {
    await open('/earnings');

    expect(query('without-data')?.textContent).toContain('VWCE');
    expect(query('without-data')?.textContent).toContain('RHM');
  });

  it('filters by the scope of the query', async () => {
    await open('/earnings?scope=WATCHED');
    const tickers = queryAll('ticker').map(ticker =>
      ticker.textContent?.trim()
    );

    expect(tickers).toContain('AAPL');
    expect(tickers).not.toContain('SAP');
    expect(query('without-data')?.textContent).not.toContain('VWCE');
  });

  it('shows only the upcoming earnings', async () => {
    await open('/earnings?period=UPCOMING');

    expect(query('section-UPCOMING')).not.toBeNull();
    expect(query('section-REPORTED')).toBeNull();
  });

  it('shows the earnings of the range of the query', async () => {
    await open('/earnings?from=2000-01-01&to=2000-03-31');

    expect(queryAll('event')).toEqual([]);
    expect(element.textContent).toContain('No earnings events');
  });

  it('switches to the month view', async () => {
    await open('/earnings');

    element.querySelectorAll<HTMLElement>('vx-radio-button')[1].click();
    await stable();

    expect(url()).toBe('/earnings?view=month');
    expect(element.querySelector('vx-calendar')).not.toBeNull();
    expect(query('reset-range')).toBeNull();
  });

  it('shows the earnings of a selected day of the month', async () => {
    await open('/earnings?view=month');
    const entry = queryAll('entry')[0];
    const day = entry.closest<HTMLElement>('[data-test="day"]');
    const ticker = entry.textContent?.trim();

    day?.querySelector('button')?.click();
    await stable();

    expect(query('day-filter')).not.toBeNull();
    expect(queryAll('ticker').map(t => t.textContent?.trim())).toContain(
      ticker
    );
    expect(queryAll('event').length).toBeLessThanOrEqual(
      queryAll('entry').length
    );

    query('day-filter')?.querySelector('button')?.click();
    await stable();
    expect(query('day-filter')).toBeNull();
  });

  it('navigates the months with the month in the query', async () => {
    await open('/earnings?view=month');

    query('next')?.click();
    await stable();

    expect(url()).toMatch(/^\/earnings\?view=month&month=\d{4}-\d{2}$/);
  });

  it('synchronizes the earnings', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout'] });
    try {
      await open('/earnings');

      query('synchronize')?.click();
      await harness.fixture.whenStable();
      expect(query('sync-state')?.textContent).toContain('Synchronizing');

      vi.runAllTimers();
      await harness.fixture.whenStable();
      expect(query('sync-state')?.textContent).toContain(
        'Partially synchronized'
      );
    } finally {
      vi.useRealTimers();
    }
  });
});
