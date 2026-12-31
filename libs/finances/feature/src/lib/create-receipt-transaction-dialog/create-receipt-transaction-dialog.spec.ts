import {
  HttpTestingController,
  TestRequest,
} from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { queryErrorMapper } from '@vuestra/backend/api';
import { DIALOG_DATA, DialogRef } from '@vuestra/components/dialog';
import { provideHttpErrorMappers, QueryClient } from '@vuestra/core/http';
import { expectRequest, provideHttpTesting } from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { AccountDto } from '@vuestra/finances/api';
import { TRANSACTIONS_KEYS } from '@vuestra/finances/data-access';
import en from '../../i18n/en.json';
import {
  CreateReceiptTransactionDialog,
  CreateReceiptTransactionDialogData,
} from './create-receipt-transaction-dialog';

const URL_CREATE =
  'https://api.cycrilabs.com/api/business/command/accounting/accounts/a1/transactions/receipt-transaction';

const ACCOUNT = {
  id: 'a1',
  name: 'Checking',
  type: 'DEPOSITORY',
  currency: 'EUR',
} as AccountDto;

describe('CreateReceiptTransactionDialog', () => {
  let fixture: ComponentFixture<CreateReceiptTransactionDialog>;
  let element: HTMLElement;
  const close = vi.fn();
  const createObjectURL = URL.createObjectURL;

  const create = () =>
    element.querySelector<HTMLButtonElement>('button[type=submit]')!;

  async function choose(name: string) {
    const input = element.querySelector<HTMLInputElement>('input[type=file]')!;
    Object.defineProperty(input, 'files', {
      value: [new File(['content'], name, { type: 'image/png' })],
      configurable: true,
    });
    input.dispatchEvent(new Event('change'));
    await fixture.whenStable();
  }

  function fail(request: TestRequest, status: number, body: object | null) {
    if (status === 0) {
      request.error(new ProgressEvent('error'));
    } else {
      request.flush(body, { status, statusText: 'Error' });
    }
  }

  beforeEach(async () => {
    close.mockReset();
    URL.createObjectURL = () => 'blob:receipt';
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: { finances: en } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
      providers: [
        provideHttpTesting(),
        provideHttpErrorMappers(queryErrorMapper),
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
        { provide: DialogRef, useValue: { close } },
        {
          provide: DIALOG_DATA,
          useValue: {
            entity: ACCOUNT,
          } satisfies CreateReceiptTransactionDialogData,
        },
      ],
    });
    fixture = TestBed.createComponent(CreateReceiptTransactionDialog);
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  afterEach(() => (URL.createObjectURL = createObjectURL));

  it('should offer only JPEG and PNG', () => {
    expect(
      element.querySelector<HTMLInputElement>('input[type=file]')?.accept
    ).toBe('image/jpeg,image/png');
  });

  it('should upload the file that is chosen in the end with its name', async () => {
    expect(create().disabled).toBe(true);

    await choose('first.png');
    expect(create().disabled).toBe(false);

    element
      .querySelector<HTMLButtonElement>('[aria-label="Remove first.png"]')!
      .click();
    await fixture.whenStable();
    expect(create().disabled).toBe(true);
    fixture.componentInstance.onCreate(new Event('submit'));
    await fixture.whenStable();
    TestBed.inject(HttpTestingController).expectNone(URL_CREATE);

    await choose('second.png');
    create().click();

    const request = await expectRequest(URL_CREATE);
    const receipt = (request.request.body as FormData).get('receipt') as File;
    expect(receipt.name).toBe('second.png');
  });

  it('should send one request on a double click and show the progress', async () => {
    await choose('bakery.png');

    create().click();
    // like Enter pressed twice, before the button is disabled
    fixture.componentInstance.onCreate(new Event('submit'));

    // fails with more than one request
    const request = await expectRequest(URL_CREATE);
    fixture.detectChanges();
    expect(create().disabled).toBe(true);
    expect(create().querySelector('[data-loading-spinner]')).not.toBeNull();
    expect(element.textContent).toContain('The receipt is being read.');

    request.flush({ data: {} });
    await vi.waitFor(() => expect(close).toHaveBeenCalledWith(true));
  });

  it('should reload the transactions when it is cancelled during the upload', async () => {
    const invalidate = vi.spyOn(
      TestBed.inject(QueryClient),
      'invalidateQueries'
    );
    await choose('bakery.png');
    create().click();
    const request = await expectRequest(URL_CREATE);

    fixture.componentInstance.onCancel();
    fixture.destroy();
    request.flush({ data: {} });

    await vi.waitFor(() =>
      expect(invalidate).toHaveBeenCalledWith({
        queryKey: TRANSACTIONS_KEYS.all(),
      })
    );
  });

  it.each([
    [0, null, en.errors['server-not-available']],
    [400, { message: 'Not a readable image' }, 'Not a readable image'],
    [403, null, en.errors['receipt-forbidden']],
    [403, { message: 'No access to the account' }, 'No access to the account'],
    [413, null, en.errors['receipt-too-large']],
    [500, { message: '{"error": {}}' }, en.errors['receipt-not-processed']],
  ])(
    'should explain the status %i and allow another try',
    async (status, body, message) => {
      const box = () => element.querySelector('vx-api-error-box');
      await choose('bakery.png');
      create().click();
      fail(await expectRequest(URL_CREATE), status, body);
      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(box()?.textContent).toContain(message);
      });

      expect(close).not.toHaveBeenCalled();
      expect(element.textContent).toContain('bakery.png');
      expect(element.textContent).toContain('Checking');

      create().click();
      fail(await expectRequest(URL_CREATE), status, body);
      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(box()).not.toBeNull();
      });
      await choose('other.png');
      expect(box()).toBeNull();
    }
  );
});
