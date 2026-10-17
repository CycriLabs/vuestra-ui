import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DATE_LOCALE } from '@angular/material/core';
import { processErrorMapper } from '@eam-js/backend/api';
import { DIALOG_DATA, DialogRef } from '@eam-js/components/dialog';
import { provideHttpErrorMappers } from '@eam-js/core/http';
import { provideHttpTesting } from '@eam-js/core/http/testing';
import { enUS } from '@eam-js/core/time';
import { TranslocoTestingModule } from '@eam-js/core/i18n';
import { ExchangeRateDto } from '@eam-js/finances/api';
import en from '../../i18n/en.json';
import { ExchangeRateDialog } from './exchange-rate-dialog';
import { ExchangeRateDialogData } from './exchange-rate-model';

const SET_URL =
  'https://api.cycrilabs.com/api/business/command/accounting/exchange-rates';

const RATE: ExchangeRateDto = {
  id: 'rate-1',
  fromCurrency: 'EUR',
  toCurrency: 'USD',
  date: '2026-10-16',
  rate: 1.085,
  source: 'SYNCHRONIZED',
  creator: 'alice',
  created: '2026-10-16T17:00:00',
  updated: '2026-10-16T17:00:00',
};

describe('ExchangeRateDialog', () => {
  let fixture: ComponentFixture<ExchangeRateDialog>;
  let element: HTMLElement;
  let httpController: HttpTestingController;
  let close: ReturnType<typeof vi.fn>;

  const text = () => element.textContent?.replace(/\s+/g, ' ') ?? '';
  const rateInput = () =>
    element.querySelector<HTMLInputElement>('#exchange-rate-rate')!;
  const errors = () =>
    Array.from(element.querySelectorAll('vx-error')).map(error =>
      error.textContent?.trim()
    );

  async function create(data: ExchangeRateDialogData) {
    close = vi.fn();
    await TestBed.configureTestingModule({
      imports: [
        ExchangeRateDialog,
        TranslocoTestingModule.forRoot({
          langs: { en: { finances: en } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideHttpTesting(),
        provideHttpErrorMappers(processErrorMapper),
        { provide: MAT_DATE_LOCALE, useValue: enUS },
        { provide: DialogRef, useValue: { close } },
        { provide: DIALOG_DATA, useValue: data },
      ],
    }).compileComponents();

    httpController = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(ExchangeRateDialog);
    element = fixture.nativeElement;
    await fixture.whenStable();
  }

  async function enterRate(value: string) {
    rateInput().value = value;
    rateInput().dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  async function submit() {
    element
      .querySelector('form')!
      .dispatchEvent(new Event('submit', { cancelable: true }));
    await fixture.whenStable();
  }

  afterEach(() => httpController.verify());

  it('keeps the pair and date of a rate to edit and explains its source', async () => {
    await create({ entity: RATE });

    expect(rateInput().value).toBe('1.085');
    expect(text()).toContain('1 EUR = 1.085 USD');
    expect(text()).toContain('becomes a manual rate');
    expect(
      element.querySelector('#exchange-rate-date')?.hasAttribute('disabled')
    ).toBe(true);
  });

  it('sends the rate as entered and closes with the saved rate', async () => {
    await create({ entity: RATE });
    await enterRate('1,0850000001');
    await submit();

    const request = httpController.expectOne(SET_URL);
    expect(request.request.body).toEqual({
      data: {
        fromCurrency: 'EUR',
        toCurrency: 'USD',
        date: '2026-10-16',
        rate: '1.0850000001',
      },
      metadata: {},
    });
    request.flush({ data: { ...RATE, source: 'MANUAL' }, metadata: {} });

    await vi.waitFor(() =>
      expect(close).toHaveBeenCalledWith({ ...RATE, source: 'MANUAL' })
    );
  });

  it('rejects an invalid rate without calling the backend', async () => {
    await create({ entity: RATE });
    await enterRate('0');
    await submit();

    expect(errors()).toContain('The rate must be greater than zero.');
    httpController.expectNone(SET_URL);
  });

  it('shows the validation errors of the backend at their fields', async () => {
    await create({ entity: RATE });
    await enterRate('2');
    await submit();

    httpController.expectOne(SET_URL).flush(
      {
        data: {
          code: 'VALIDATION_ERROR',
          message: 'Validation failed.',
          details: [{ detail: 'must be at most 1', source: 'rate' }],
        },
        metadata: {},
      },
      { status: 400, statusText: 'Bad Request' }
    );
    await vi.waitFor(async () => {
      await fixture.whenStable();
      expect(errors()).toContain('must be at most 1');
    });
    expect(close).not.toHaveBeenCalled();
  });

  it('shows an error of the request as a whole', async () => {
    await create({ entity: RATE });
    await submit();

    httpController.expectOne(SET_URL).flush(
      {
        data: {
          code: 'VALIDATION_ERROR',
          message: 'An exchange rate needs two different currencies',
        },
        metadata: {},
      },
      { status: 400, statusText: 'Bad Request' }
    );
    await vi.waitFor(async () => {
      await fixture.whenStable();
      expect(text()).toContain(
        'An exchange rate needs two different currencies'
      );
    });
  });
});
