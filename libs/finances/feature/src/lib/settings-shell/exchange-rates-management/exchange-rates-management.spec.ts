import {
  HttpTestingController,
  TestRequest,
} from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { Dialog } from '@vuestra/components/dialog';
import {
  provideFeatureShellSlotsTesting,
  renderFeatureShellSlot,
} from '@vuestra/components/feature-shell-container/testing';
import { ToastService } from '@vuestra/components/toast';
import {
  expectRequest,
  provideHttpTesting,
  settleFixture,
} from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { ExchangeRateDto, ExchangeRateSyncDto } from '@vuestra/finances/api';
import { of } from 'rxjs';
import en from '../../../i18n/en.json';
import { ExchangeRatesManagement } from './exchange-rates-management';
import { ExchangeRatesStore, toQueryParams } from './exchange-rates.store';

const API = 'https://api.cycrilabs.com/api/business';
const RATES_URL = `${API}/query/accounting/exchange-rates`;
const SYNC_URL = `${API}/query/accounting/exchange-rates/sync`;
const FIRST_PAGE = `${RATES_URL}?$skip=0&$sort=date,desc&$top=25`;

const rate = (extra: Partial<ExchangeRateDto>): ExchangeRateDto => ({
  id: 'rate-1',
  fromCurrency: 'EUR',
  toCurrency: 'USD',
  date: '2026-10-16',
  rate: 1.085,
  source: 'SYNCHRONIZED',
  creator: 'alice',
  created: '2026-10-16T17:00:00',
  updated: '2026-10-16T17:00:00',
  ...extra,
});

const RATES = [
  rate({ id: 'rate-1' }),
  rate({ id: 'rate-2', toCurrency: 'JPY', rate: 177.82, source: 'MANUAL' }),
];

const run = (extra: Partial<ExchangeRateSyncDto>): ExchangeRateSyncDto => ({
  status: 'RUNNING',
  trigger: 'MANUAL',
  provider: 'frankfurter',
  baseCurrency: 'EUR',
  currencies: ['JPY', 'USD'],
  startDate: '2026-10-01',
  endDate: '2026-10-16',
  startedAt: '2026-10-17T16:31:01.026728',
  retrieved: 0,
  created: 0,
  updated: 0,
  skipped: 0,
  failed: 0,
  errors: [],
  ...extra,
});

describe('ExchangeRatesManagement', () => {
  let fixture: ComponentFixture<ExchangeRatesManagement>;
  let element: HTMLElement;
  let httpController: HttpTestingController;
  let toast: {
    success: ReturnType<typeof vi.fn>;
    error: ReturnType<typeof vi.fn>;
  };
  let confirm: ReturnType<typeof vi.fn>;
  let openDialog: ReturnType<typeof vi.fn>;
  let portal: HTMLElement;

  const text = () => element.textContent?.replace(/\s+/g, ' ') ?? '';
  const button = (label: string) =>
    Array.from(document.querySelectorAll('button')).find(
      candidate =>
        candidate.textContent?.trim().endsWith(label) ||
        candidate.getAttribute('aria-label') === label
    ) as HTMLButtonElement;

  async function flush(
    url: string,
    body: Parameters<TestRequest['flush']>[0],
    options?: Parameters<TestRequest['flush']>[1]
  ) {
    const request = await expectRequest(url);
    request.flush(body, options);
    return request;
  }

  const flushRates = (rates = RATES) =>
    flush(FIRST_PAGE, {
      data: rates,
      meta: {
        count: rates.length,
        filterCount: rates.length,
        totalCount: rates.length,
      },
    });

  beforeEach(async () => {
    toast = { success: vi.fn(), error: vi.fn() };
    confirm = vi.fn(() => of(true));
    openDialog = vi.fn();

    await TestBed.configureTestingModule({
      imports: [
        ExchangeRatesManagement,
        TranslocoTestingModule.forRoot({
          langs: { en: { finances: en } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideHttpTesting(),
        provideRouter([]),
        provideFeatureShellSlotsTesting(),
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
        { provide: ToastService, useValue: toast },
        { provide: ConfirmationService, useValue: { open: confirm } },
        { provide: Dialog, useValue: { open: openDialog, openDialogs: [] } },
      ],
    }).compileComponents();

    httpController = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(ExchangeRatesManagement);
    element = fixture.nativeElement;
    fixture.detectChanges();
    portal = renderFeatureShellSlot('actions');
  });

  afterEach(() => {
    httpController.verify();
    portal.remove();
  });

  it('shows the rates with their direction and source', async () => {
    await flushRates();
    await flush(SYNC_URL, null, { status: 404, statusText: 'Not Found' });
    await settleFixture(fixture);

    expect(text()).toContain('1 EUR = 1.0850 USD');
    expect(text()).toContain('1 EUR = 177.8200 JPY');
    expect(text()).toContain('Synchronized');
    expect(text()).toContain('Manual');
    expect(text()).toContain(
      'No synchronization has run since the server was started.'
    );
  });

  it('keeps the filters in the URL and shows their first page', async () => {
    await flushRates();
    await flush(SYNC_URL, null, { status: 404, statusText: 'Not Found' });
    await settleFixture(fixture);
    const store = fixture.debugElement.injector.get(ExchangeRatesStore);
    store.setState({ ...store.state(), pageIndex: 2 });
    await flush(`${RATES_URL}?$skip=25&$sort=date,desc&$top=25`, {
      data: [],
      meta: { count: 0, filterCount: 0, totalCount: 0 },
    });

    store.filters.set({ fromCurrency: 'EUR', source: 'MANUAL' });
    await flush(
      `${RATES_URL}?$skip=0&$sort=date,desc&$top=25&fromCurrency=EUR&source=MANUAL`,
      {
        data: [RATES[1]],
        meta: { count: 1, filterCount: 1, totalCount: 1 },
      }
    );
    await settleFixture(fixture);

    expect(TestBed.inject(Router).url).toBe('/?from=EUR&source=MANUAL');
    expect(store.state().pageIndex).toBe(1);
  });

  it('shows an error with a retry when the rates cannot be loaded', async () => {
    await flush(FIRST_PAGE, null, { status: 500, statusText: 'Server Error' });
    await flush(SYNC_URL, null, { status: 404, statusText: 'Not Found' });
    await settleFixture(fixture);

    expect(text()).toContain('The exchange rates could not be loaded');

    button('Retry').click();
    await flushRates();
    await flush(SYNC_URL, null, { status: 404, statusText: 'Not Found' });
    await settleFixture(fixture);

    expect(text()).toContain('1 EUR = 1.0850 USD');
  });

  it('blocks a new synchronization while one runs and reloads the rates once it finished', async () => {
    await flushRates();
    await flush(SYNC_URL, run({ status: 'RUNNING' }));
    await settleFixture(fixture);

    expect(text()).toContain('Running');
    expect(button('Synchronize exchange rates').disabled).toBe(true);

    button('Refresh').click();
    await flushRates();
    await flush(
      SYNC_URL,
      run({
        status: 'SUCCEEDED',
        finishedAt: '2026-10-17T16:31:02',
        retrieved: 48,
        created: 42,
        skipped: 6,
      })
    );
    // the finished run reloads the rates
    await flushRates();
    await settleFixture(fixture);

    expect(button('Synchronize exchange rates').disabled).toBe(false);
    expect(text()).toContain('Synchronization succeeded');
    expect(toast.success).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'finances.sec-exchange-rates.sync-result',
        params: { created: 42, updated: 0, skipped: 6, failed: 0 },
      })
    );
  });

  it('shows the errors of a failed synchronization', async () => {
    await flushRates();
    await flush(
      SYNC_URL,
      run({
        status: 'FAILED',
        finishedAt: '2026-10-17T16:31:02',
        errors: ['The rates of frankfurter are stale since 2026-10-09'],
      })
    );
    await settleFixture(fixture);

    expect(text()).toContain('Synchronization failed');
    expect(text()).toContain(
      'The rates of frankfurter are stale since 2026-10-09'
    );
    // a run that finished before the page was opened is no news
    expect(toast.error).not.toHaveBeenCalled();
  });

  it('follows a started synchronization and reloads the rates once it finished', async () => {
    await flushRates();
    await flush(SYNC_URL, null, { status: 404, statusText: 'Not Found' });
    await settleFixture(fixture);

    openDialog.mockReturnValue({ closed: of(run({ status: 'RUNNING' })) });
    button('Synchronize exchange rates').click();
    await flush(
      SYNC_URL,
      run({
        status: 'SUCCEEDED',
        finishedAt: '2026-10-17T16:31:02',
        created: 42,
      })
    );
    await flushRates();
    await settleFixture(fixture);

    expect(toast.success).toHaveBeenCalledWith(
      expect.objectContaining({
        params: { created: 42, updated: 0, skipped: 0, failed: 0 },
      })
    );
  });

  it('reports no run that finished without being seen running', async () => {
    await flushRates();
    await flush(
      SYNC_URL,
      run({ status: 'SUCCEEDED', finishedAt: '2026-10-17T16:31:02' })
    );
    await settleFixture(fixture);

    button('Refresh').click();
    await flushRates();
    await flush(
      SYNC_URL,
      run({
        trigger: 'SCHEDULED',
        status: 'SUCCEEDED',
        startedAt: '2026-10-18T06:00:00',
        finishedAt: '2026-10-18T06:00:02',
      })
    );
    await settleFixture(fixture);

    expect(text()).toContain('Scheduled');
    expect(toast.success).not.toHaveBeenCalled();
  });

  it('deletes a rate after confirmation and reloads the rates', async () => {
    await flushRates();
    await flush(SYNC_URL, null, { status: 404, statusText: 'Not Found' });
    await settleFixture(fixture);

    (
      fixture.componentInstance as unknown as {
        onDelete(rate: ExchangeRateDto): void;
      }
    ).onDelete(RATES[0]);

    expect(confirm).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'finances.sec-exchange-rates.delete-synchronized-message',
        params: expect.objectContaining({ rate: '1 EUR = 1.0850 USD' }),
      })
    );
    const request = await flush(
      `${API}/command/accounting/exchange-rates/rate-1/delete`,
      {}
    );
    expect(request.request.method).toBe('POST');
    await flushRates([RATES[1]]);
    await settleFixture(fixture);

    expect(text()).not.toContain('1 EUR = 1.0850 USD');
  });
});

describe('toQueryParams', () => {
  it('maps the filter, page and sort', () => {
    expect(
      toQueryParams(
        {
          fromCurrency: 'EUR',
          toCurrency: null,
          date: { start: new Date(2026, 9, 1), end: null },
          source: 'MANUAL',
        },
        {
          pageIndex: 3,
          pageSize: 10,
          sort: { columnId: 'rate', direction: 'asc' },
        }
      )
    ).toEqual({
      fromCurrency: 'EUR',
      toCurrency: undefined,
      startDate: '2026-10-01',
      endDate: undefined,
      source: 'MANUAL',
      $top: 10,
      $skip: 20,
      $sort: ['rate,asc'],
    });
  });
});
