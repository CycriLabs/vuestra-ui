import { Component, inject, input, model } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MAT_DATE_LOCALE } from '@angular/material/core';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { isoDate } from '@eam-js/components/calendar';
import { RadioButton, RadioGroup } from '@eam-js/components/radio-group';
import { ToastService } from '@eam-js/components/toast';
import {
  ApiError,
  HttpConfiguration,
  MODULE_CONFIGS,
  QueryClient,
} from '@eam-js/core/http';
import { provideHttpTesting } from '@eam-js/core/http/testing';
import { TranslocoTestingModule } from '@eam-js/core/i18n';
import { provideL10n } from '@eam-js/core/l10n';
import { enUS } from '@eam-js/core/time';
import {
  EarningsCalendarDto,
  EarningsCalendarParams,
  EarningsEventDto,
  EarningsScope,
  EarningsSecurityDto,
  EarningsSyncDto,
} from '@eam-js/finances/api';
import { EarningsApiService } from '@eam-js/finances/data-access';
import { addDays, addMonths, endOfMonth, startOfMonth } from 'date-fns';
import { Observable, of, throwError } from 'rxjs';
import en from '../../../i18n/en.json';
import { EarningsDashboard } from './earnings-dashboard';
import { EarningsFilters } from './earnings-filters';

const TODAY = new Date();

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

function security(
  ticker: string,
  watched: boolean,
  owned: boolean
): EarningsSecurityDto {
  return {
    securityId: ticker.toLowerCase(),
    ticker,
    name: `${ticker} Inc.`,
    isin: null,
    exchangeOperatingMic: null,
    watched,
    owned,
  };
}

function earningsEvent(
  ticker: string,
  date: Date,
  watched: boolean,
  owned: boolean
): EarningsEventDto {
  const reported = isoDate(date) < isoDate(TODAY);
  return {
    ...security(ticker, watched, owned),
    id: `${ticker}-${isoDate(date)}`,
    fiscalPeriod: 'Q3 2026',
    fiscalYear: 2026,
    fiscalQuarter: 3,
    fiscalPeriodEnd: null,
    announcementDate: isoDate(date),
    announcementTiming: 'AFTER_MARKET_CLOSE',
    status: reported ? 'REPORTED' : 'UPCOMING',
    estimatedEps: 1.5,
    reportedEps: reported ? 1.6 : null,
    surprise: reported ? 0.1 : null,
    surprisePercent: reported ? 6.67 : null,
    estimatedRevenue: null,
    reportedRevenue: null,
    currency: 'USD',
  };
}

const EVENTS = [
  earningsEvent('AAPL', addDays(TODAY, -40), true, true),
  earningsEvent('SAP', TODAY, false, true),
  earningsEvent('MSFT', addDays(TODAY, 40), true, false),
];
const WITHOUT_DATA = [security('VWCE', false, true)];

function inScope(security: EarningsSecurityDto, scope: EarningsScope) {
  return (
    scope === 'ALL' ||
    (scope === 'WATCHED' && security.watched) ||
    (scope === 'OWNED' && security.owned)
  );
}

function run(status: EarningsSyncDto['status']): EarningsSyncDto {
  return {
    status,
    trigger: 'MANUAL',
    provider: 'eulerpool',
    force: false,
    startedAt: '2026-10-26T06:00:00',
    finishedAt: status === 'RUNNING' ? null : '2026-10-26T06:01:00',
    securities: 4,
    succeeded: status === 'RUNNING' ? 0 : 3,
    skipped: 0,
    failed: status === 'RUNNING' ? 0 : 1,
    created: 0,
    updated: 0,
    lastSuccessAt: null,
    error: null,
    failures:
      status === 'RUNNING'
        ? []
        : [{ securityId: 'vwce', ticker: 'VWCE', message: 'No data' }],
  };
}

class FakeEarnings {
  readonly requests: EarningsCalendarParams[] = [];
  events = EVENTS;
  withoutData = WITHOUT_DATA;
  loadFailure: ApiError | null = null;
  status: EarningsSyncDto | null = null;
  syncFailure: ApiError | null = null;
  started = 0;

  calendar(
    from: string,
    to: string,
    scope: EarningsScope
  ): Observable<EarningsCalendarDto> {
    this.requests.push({ from, to, scope });
    if (this.loadFailure) {
      return throwError(() => this.loadFailure);
    }
    return of({
      from,
      to,
      scope,
      events: this.events.filter(
        event =>
          inScope(event, scope) &&
          event.announcementDate >= from &&
          event.announcementDate <= to
      ),
      securitiesWithoutData: this.withoutData.filter(security =>
        inScope(security, scope)
      ),
      lastSuccessAt: '2026-10-26T06:01:00',
    });
  }

  syncStatus(): Observable<EarningsSyncDto | null> {
    return of(this.status);
  }

  sync(): Observable<EarningsSyncDto> {
    if (this.syncFailure) {
      return throwError(() => this.syncFailure);
    }
    this.started++;
    this.status = run('RUNNING');
    return of(this.status);
  }
}

describe('EarningsDashboard', () => {
  let harness: RouterTestingHarness;
  let element: HTMLElement;
  let earnings: FakeEarnings;
  let toast: {
    success: ReturnType<typeof vi.fn>;
    error: ReturnType<typeof vi.fn>;
  };

  const query = (name: string) =>
    element.querySelector<HTMLElement>(`[data-test="${name}"]`);
  const queryAll = (name: string) =>
    Array.from(element.querySelectorAll<HTMLElement>(`[data-test="${name}"]`));
  const tickers = () =>
    queryAll('ticker').map(ticker => ticker.textContent?.trim());
  const url = () => TestBed.inject(Router).url;

  async function settle() {
    const queryClient = TestBed.inject(QueryClient);
    await vi.waitFor(() => expect(queryClient.isFetching()).toBe(0));
    await vi.waitFor(() => expect(queryClient.isMutating()).toBe(0));
    harness.detectChanges();
    await harness.fixture.whenStable();
  }

  async function open(path: string) {
    harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(path, EarningsDashboard);
    element = harness.routeNativeElement as HTMLElement;
    await settle();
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
    earnings = new FakeEarnings();
    toast = { success: vi.fn(), error: vi.fn() };
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: { finances: en } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideHttpTesting(),
        provideRouter([{ path: 'earnings', component: EarningsDashboard }]),
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
        { provide: MAT_DATE_LOCALE, useValue: enUS },
        HttpConfiguration,
        {
          provide: MODULE_CONFIGS,
          useValue: { moduleName: 'api', url: 'http://localhost:3333' },
          multi: true,
        },
        { provide: ToastService, useValue: toast },
        { provide: EarningsApiService, useValue: earnings },
      ],
    });
    TestBed.overrideComponent(EarningsFilters, {
      remove: { imports: [RadioGroup, RadioButton] },
      add: { imports: [RadioGroupStub, RadioButtonStub] },
    });
    await TestBed.compileComponents();
  });

  it('loads the earnings from 3 months back to 3 months ahead', async () => {
    await open('/earnings');

    expect(earnings.requests).toEqual([
      {
        from: isoDate(addMonths(TODAY, -3)),
        to: isoDate(addMonths(TODAY, 3)),
        scope: 'ALL',
      },
    ]);
    expect(query('section-REPORTED')?.textContent).toContain('AAPL');
    expect(query('section-UPCOMING')?.textContent).toContain('MSFT');
    expect(query('last-updated')?.textContent).toContain(
      'Earnings data updated Oct 26, 2026'
    );
    expect(query('without-data')?.textContent).toContain('VWCE');
  });

  it('loads the scope and range of the query', async () => {
    await open('/earnings?scope=WATCHED&from=2026-01-01&to=2026-12-31');

    expect(earnings.requests).toEqual([
      { from: '2026-01-01', to: '2026-12-31', scope: 'WATCHED' },
    ]);
  });

  it('shows only the upcoming earnings', async () => {
    await open('/earnings?period=UPCOMING');

    expect(tickers()).toEqual(['SAP', 'MSFT']);
    expect(query('section-REPORTED')).toBeNull();
  });

  it('loads the shown month in the month view', async () => {
    await open('/earnings');

    element.querySelectorAll<HTMLElement>('vx-radio-button')[1].click();
    await settle();

    expect(url()).toBe('/earnings?view=month');
    expect(earnings.requests.at(-1)).toEqual({
      from: isoDate(startOfMonth(TODAY)),
      to: isoDate(endOfMonth(TODAY)),
      scope: 'ALL',
    });
    expect(queryAll('entry').map(entry => entry.textContent?.trim())).toEqual([
      'SAP',
    ]);
  });

  it('shows the earnings of a selected day', async () => {
    const otherDay = new Date(
      TODAY.getFullYear(),
      TODAY.getMonth(),
      TODAY.getDate() === 1 ? 2 : 1
    );
    earnings.events = [...EVENTS, earningsEvent('ALV', otherDay, false, true)];
    await open('/earnings?view=month');
    expect(tickers()).toContain('ALV');

    element
      .querySelector<HTMLElement>(`[data-date="${isoDate(TODAY)}"] button`)
      ?.click();
    await settle();

    expect(query('day-filter')).not.toBeNull();
    expect(tickers()).toEqual(['SAP']);
  });

  it('shows the empty state without tracked securities', async () => {
    earnings.events = [];
    earnings.withoutData = [];
    await open('/earnings');

    expect(query('empty')).not.toBeNull();
    expect(query('empty')?.querySelector('a')?.getAttribute('href')).toBe(
      '/finances/watchlist'
    );
  });

  it('shows an error of the calendar', async () => {
    earnings.loadFailure = new ApiError('Boom', 500);
    await open('/earnings');

    expect(query('error')?.textContent).toContain(
      'The earnings could not be loaded: Boom'
    );
  });

  it('synchronizes the earnings and reloads the calendar afterwards', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'setInterval'] });
    try {
      await open('/earnings');
      const requests = earnings.requests.length;

      query('synchronize')?.click();
      await vi.advanceTimersByTimeAsync(0);
      harness.detectChanges();
      expect(earnings.started).toBe(1);
      expect(query('sync-state')?.textContent).toContain('Synchronizing');
      expect((query('synchronize') as HTMLButtonElement).disabled).toBe(true);

      earnings.status = run('PARTIALLY_FAILED');
      await vi.waitFor(async () => {
        await vi.advanceTimersByTimeAsync(1_000);
        harness.detectChanges();
        expect(query('sync-state')?.textContent).toContain(
          'Partially synchronized'
        );
      });

      expect(earnings.requests.length).toBeGreaterThan(requests);
      expect(toast.error).toHaveBeenCalledWith(
        expect.objectContaining({
          params: expect.objectContaining({ failures: 'VWCE: No data' }),
        })
      );
    } finally {
      vi.useRealTimers();
    }
  });

  it('keeps the calendar if no earnings data provider is configured', async () => {
    earnings.syncFailure = new ApiError('No earnings data provider', 503);
    await open('/earnings');

    query('synchronize')?.click();
    await settle();

    expect(toast.error).toHaveBeenCalledWith(
      expect.objectContaining({
        message:
          'No earnings data is available: No earnings data provider. Configure an earnings data provider, e.g. an Eulerpool API key.',
      })
    );
    expect(tickers()).toContain('AAPL');
  });

  it('explains a running synchronization', async () => {
    earnings.syncFailure = new ApiError('Conflict', 409);
    await open('/earnings');

    query('synchronize')?.click();
    await settle();

    expect(toast.error).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'An earnings synchronization is already running.',
      })
    );
    expect(tickers()).toContain('AAPL');
  });
});
