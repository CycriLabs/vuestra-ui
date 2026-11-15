import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { queryErrorMapper } from '@vuestra/backend/api';
import { DIALOG_DATA, DialogRef } from '@vuestra/components/dialog';
import { provideHttpErrorMappers } from '@vuestra/core/http';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { ExchangeRateSyncDto } from '@vuestra/finances/api';
import en from '../../i18n/en.json';
import {
  SyncExchangeRatesDialog,
  SyncExchangeRatesDialogData,
} from './sync-exchange-rates-dialog';

const SYNC_URL =
  'https://api.cycrilabs.com/api/business/command/accounting/exchange-rates/sync';

const RUN: ExchangeRateSyncDto = {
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
};

describe('SyncExchangeRatesDialog', () => {
  let fixture: ComponentFixture<SyncExchangeRatesDialog>;
  let element: HTMLElement;
  let httpController: HttpTestingController;
  let close: ReturnType<typeof vi.fn>;

  const text = () => element.textContent?.replace(/\s+/g, ' ') ?? '';
  const button = (label: string) =>
    Array.from(element.querySelectorAll('button')).find(candidate =>
      candidate.textContent?.trim().endsWith(label)
    ) as HTMLButtonElement;

  beforeEach(async () => {
    close = vi.fn();
    await TestBed.configureTestingModule({
      imports: [
        SyncExchangeRatesDialog,
        TranslocoTestingModule.forRoot({
          langs: { en: { finances: en } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideHttpTesting(),
        provideHttpErrorMappers(queryErrorMapper),
        { provide: DialogRef, useValue: { close } },
        {
          provide: DIALOG_DATA,
          useValue: {
            sync: { ...RUN, status: 'SUCCEEDED' },
          } satisfies SyncExchangeRatesDialogData,
        },
      ],
    }).compileComponents();

    httpController = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(SyncExchangeRatesDialog);
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  afterEach(() => httpController.verify());

  it('explains what is synchronized', () => {
    expect(text()).toContain(
      'Synchronization retrieves the exchange rates from the configured'
    );
    expect(text()).toContain('Rates of 1 EUR in JPY, USD from frankfurter');
  });

  it('starts a synchronization of the configured days and closes with the run', async () => {
    button('Start synchronization').click();
    await fixture.whenStable();

    expect(button('Start synchronization').disabled).toBe(true);
    const request = httpController.expectOne(SYNC_URL);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({});
    request.flush(RUN);

    await vi.waitFor(() => expect(close).toHaveBeenCalledWith(RUN));
  });

  it('shows the rejection of the backend while a synchronization runs', async () => {
    button('Start synchronization').click();
    await fixture.whenStable();

    httpController
      .expectOne(SYNC_URL)
      .flush(
        apiError(409, 'Conflict', 'Exchange-rate synchronization in progress'),
        { status: 409, statusText: 'Conflict' }
      );
    await vi.waitFor(async () => {
      await fixture.whenStable();
      expect(text()).toContain(
        'An exchange rate synchronization is already running.'
      );
    });
    expect(button('Start synchronization').disabled).toBe(false);
    expect(close).not.toHaveBeenCalled();
  });

  it('explains that the synchronization is disabled', async () => {
    button('Start synchronization').click();
    await fixture.whenStable();

    httpController
      .expectOne(SYNC_URL)
      .flush(
        apiError(
          503,
          'Service Unavailable',
          'Exchange-rate synchronization is disabled'
        ),
        { status: 503, statusText: 'Service Unavailable' }
      );
    await vi.waitFor(async () => {
      await fixture.whenStable();
      expect(text()).toContain(
        'The synchronization of the exchange rates is disabled.'
      );
    });
    expect(close).not.toHaveBeenCalled();
  });

  it('shows the message of other rejections', async () => {
    button('Start synchronization').click();
    await fixture.whenStable();

    httpController.expectOne(SYNC_URL).flush(
      {
        statusCode: 400,
        reasonPhrase: 'Bad Request',
        family: 'CLIENT_ERROR',
        message: 'The start date is after the end date',
        details: [{ detail: 'The start date is after the end date' }],
      },
      { status: 400, statusText: 'Bad Request' }
    );
    await vi.waitFor(async () => {
      await fixture.whenStable();
      expect(text()).toContain('The start date is after the end date');
    });
  });
});

function apiError(statusCode: number, reasonPhrase: string, message: string) {
  return {
    statusCode,
    reasonPhrase,
    family: statusCode >= 500 ? 'SERVER_ERROR' : 'CLIENT_ERROR',
    message,
  };
}
