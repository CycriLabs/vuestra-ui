import { Component, inject, input, model } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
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
import {
  DividendMonthDto,
  DividendReportDto,
  DividendReportParams,
  DividendSyncDto,
} from '@eam-js/finances/api';
import {
  DividendsApiService,
  ReportsApiService,
} from '@eam-js/finances/data-access';
import { Observable, of, throwError } from 'rxjs';
import en from '../../../i18n/en.json';
import { DividendsDashboard } from './dividends-dashboard';

const CURRENT_YEAR = new Date().getFullYear();

// The radio group and button import each other, which the JIT compiler of the
// tests can't resolve; the page uses these stand-ins instead.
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

/** Report with data from the previous to the next year and two payments. */
function report(year: number): DividendReportDto {
  const months: DividendMonthDto[] = Array.from({ length: 12 }, (_, index) => ({
    month: `${year}-${String(index + 1).padStart(2, '0')}`,
    status: 'RECEIVED',
    received: { net: 0, gross: 0 },
  }));
  months[2].received = { net: 10, gross: 12 };
  months[8].received = { net: 20, gross: 24 };
  return {
    year,
    currency: 'EUR',
    availableYears: { from: CURRENT_YEAR - 1, to: CURRENT_YEAR + 1 },
    months,
    total: {
      received: { net: 30, gross: 36 },
      sum: { net: 30, gross: 36 },
    },
    payments: [3, 9].map(month => ({
      month: `${year}-0${month}`,
      type: 'RECEIVED' as const,
      securityId: 'ibm',
      ticker: 'IBM',
      name: 'IBM',
      paymentDate: `${year}-0${month}-10`,
      quantity: 10,
      amountPerShare: 1.2 * (month === 3 ? 1 : 2),
      securityCurrency: 'EUR',
      net: month === 3 ? 10 : 20,
      gross: month === 3 ? 12 : 24,
      netEstimated: false,
    })),
    securitiesWithoutData: [
      { securityId: 'alv', ticker: 'ALV', name: 'Allianz SE' },
    ],
    lastSyncAt: `${CURRENT_YEAR}-01-02T06:00:00`,
  };
}

function run(status: DividendSyncDto['status']): DividendSyncDto {
  return {
    status,
    trigger: 'MANUAL',
    provider: 'alpha-vantage',
    force: false,
    startedAt: `${CURRENT_YEAR}-01-02T06:00:00`,
    finishedAt:
      status === 'RUNNING' ? undefined : `${CURRENT_YEAR}-01-02T06:01:00`,
    securities: 2,
    succeeded: status === 'RUNNING' ? 0 : 1,
    skipped: 0,
    failed: status === 'RUNNING' ? 0 : 1,
    created: 0,
    updated: 0,
    failures:
      status === 'RUNNING'
        ? []
        : [{ securityId: 'alv', ticker: 'ALV', message: 'No data' }],
  };
}

class FakeReports {
  readonly requests: DividendReportParams[] = [];
  failure: ApiError | null = null;

  dividends(params: DividendReportParams): Observable<DividendReportDto> {
    this.requests.push(params);
    return this.failure
      ? throwError(() => this.failure)
      : of(report(params.year ?? CURRENT_YEAR));
  }
}

class FakeDividends {
  status: DividendSyncDto | null = null;
  failure: ApiError | null = null;
  started = 0;

  syncStatus(): Observable<DividendSyncDto | null> {
    return of(this.status);
  }

  sync(): Observable<DividendSyncDto> {
    if (this.failure) {
      return throwError(() => this.failure);
    }
    this.started++;
    this.status = run('RUNNING');
    return of(this.status);
  }
}

describe('DividendsDashboard', () => {
  let harness: RouterTestingHarness;
  let element: HTMLElement;
  let reports: FakeReports;
  let dividends: FakeDividends;
  let toast: {
    success: ReturnType<typeof vi.fn>;
    error: ReturnType<typeof vi.fn>;
  };

  const query = (name: string) =>
    element.querySelector<HTMLElement>(`[data-test="${name}"]`);
  const text = () => element.textContent?.replace(/\s+/g, ' ') ?? '';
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
    await harness.navigateByUrl(path, DividendsDashboard);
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
    reports = new FakeReports();
    dividends = new FakeDividends();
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
        provideRouter([{ path: 'dividends', component: DividendsDashboard }]),
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
        HttpConfiguration,
        {
          provide: MODULE_CONFIGS,
          useValue: { moduleName: 'api', url: 'http://localhost:3333' },
          multi: true,
        },
        { provide: ToastService, useValue: toast },
        { provide: ReportsApiService, useValue: reports },
        { provide: DividendsApiService, useValue: dividends },
      ],
    });
    TestBed.overrideComponent(DividendsDashboard, {
      remove: { imports: [RadioGroup, RadioButton] },
      add: { imports: [RadioGroupStub, RadioButtonStub] },
    });
    await TestBed.compileComponents();
  });

  it('shows the dividends of the current year', async () => {
    await open('/dividends');

    expect(reports.requests).toEqual([{ year: CURRENT_YEAR }]);
    expect(query('year')?.textContent).toContain(String(CURRENT_YEAR));
    expect(element.querySelector('dividend-chart')).not.toBeNull();
    expect(query('total')?.textContent).toContain('€30.00');
    expect(element.querySelectorAll('[data-test="payment"]')).toHaveLength(2);
    expect(query('without-data')?.textContent).toContain('Allianz SE (ALV)');
  });

  it('switches the year with the year in the query', async () => {
    await open('/dividends');

    query('previous')?.click();
    await settle();

    expect(url()).toBe(`/dividends?year=${CURRENT_YEAR - 1}`);
    expect(reports.requests.at(-1)).toEqual({ year: CURRENT_YEAR - 1 });
    expect(query('year')?.textContent).toContain(String(CURRENT_YEAR - 1));
    // the first year with data
    expect((query('previous') as HTMLButtonElement).disabled).toBe(true);
  });

  it('opens the year of the query', async () => {
    await open(`/dividends?year=${CURRENT_YEAR + 1}`);

    expect(reports.requests).toEqual([{ year: CURRENT_YEAR + 1 }]);
    expect((query('next') as HTMLButtonElement).disabled).toBe(true);
  });

  it('switches between net and gross amounts', async () => {
    await open('/dividends');

    element.querySelectorAll<HTMLElement>('vx-radio-button')[1].click();
    await settle();

    expect(query('total')?.textContent).toContain('€36.00');
  });

  it('shows the empty state without any data', async () => {
    reports.dividends = params => {
      reports.requests.push(params);
      return of({ ...report(CURRENT_YEAR), availableYears: undefined });
    };
    await open('/dividends');

    expect(query('empty')).not.toBeNull();
    expect(element.querySelector('dividend-chart')).toBeNull();
  });

  it('explains a missing exchange rate', async () => {
    reports.failure = new ApiError(
      'No exchange rate from EUR to CHF on or before 2026-09-10',
      400
    );
    await open('/dividends');

    expect(query('error')?.textContent).toContain(
      'The dividends could not be calculated: No exchange rate from EUR to CHF'
    );
  });

  it('synchronizes the dividends and reloads the report afterwards', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'setInterval'] });
    try {
      await open('/dividends');
      const requests = reports.requests.length;

      query('synchronize')?.click();
      await vi.advanceTimersByTimeAsync(0);
      harness.detectChanges();
      expect(dividends.started).toBe(1);
      expect(query('sync-state')?.textContent).toContain('Synchronizing');
      expect((query('synchronize') as HTMLButtonElement).disabled).toBe(true);

      dividends.status = run('PARTIALLY_FAILED');
      await vi.waitFor(async () => {
        await vi.advanceTimersByTimeAsync(1_000);
        harness.detectChanges();
        expect(query('sync-state')?.textContent).toContain(
          'Partially synchronized'
        );
      });

      expect(reports.requests.length).toBeGreaterThan(requests);
      expect(toast.error).toHaveBeenCalledWith(
        expect.objectContaining({
          params: expect.objectContaining({ failures: 'ALV: No data' }),
        })
      );
    } finally {
      vi.useRealTimers();
    }
  });

  it('keeps the report if the synchronization cannot be started', async () => {
    dividends.failure = new ApiError('No dividend data provider', 503);
    await open('/dividends');

    query('synchronize')?.click();
    await settle();

    expect(toast.error).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining(
          'No dividend data is available: No dividend data provider'
        ),
      })
    );
    expect(query('total')?.textContent).toContain('€30.00');
  });
});
