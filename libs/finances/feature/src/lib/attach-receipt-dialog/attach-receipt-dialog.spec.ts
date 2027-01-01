import {
  HttpTestingController,
  TestRequest,
} from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { queryErrorMapper } from '@vuestra/backend/api';
import { DIALOG_DATA, DialogRef } from '@vuestra/components/dialog';
import { provideHttpErrorMappers, QueryClient } from '@vuestra/core/http';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { TransactionDto } from '@vuestra/finances/api';
import {
  ACCOUNT_TRANSACTIONS_KEYS,
  TRANSACTIONS_KEYS,
} from '@vuestra/finances/data-access';
import en from '../../i18n/en.json';
import {
  AttachReceiptDialog,
  AttachReceiptDialogData,
} from './attach-receipt-dialog';

const URL_ATTACH =
  'https://api.cycrilabs.com/api/business/command/accounting/accounts/a1/transactions/attach-receipt';

const TRANSACTION = { id: 't1', accountId: 'a1' } as TransactionDto;

describe('AttachReceiptDialog', () => {
  let fixture: ComponentFixture<AttachReceiptDialog>;
  let element: HTMLElement;
  let http: HttpTestingController;
  const close = vi.fn();
  const createObjectURL = URL.createObjectURL;

  const text = () => element.textContent?.replace(/\s+/g, ' ') ?? '';
  const attach = () =>
    [...element.querySelectorAll('button')].find(button =>
      button.textContent?.includes('Attach')
    ) as HTMLButtonElement;

  async function choose(name: string) {
    const input = element.querySelector<HTMLInputElement>('input[type=file]')!;
    Object.defineProperty(input, 'files', {
      value: [new File(['content'], name, { type: 'image/png' })],
      configurable: true,
    });
    input.dispatchEvent(new Event('change'));
    await fixture.whenStable();
  }

  async function remove(name: string) {
    element
      .querySelector<HTMLButtonElement>(`[aria-label="Remove ${name}"]`)!
      .click();
    await fixture.whenStable();
  }

  async function fail(
    request: TestRequest,
    status: number,
    body: object | null = null
  ) {
    request.flush(body, { status, statusText: 'Error' });
    await fixture.whenStable();
  }

  const fileOf = (request: TestRequest) =>
    (request.request.body as FormData).get('receipt') as File;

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
        { provide: DialogRef, useValue: { close } },
        {
          provide: DIALOG_DATA,
          useValue: {
            transaction: TRANSACTION,
          } satisfies AttachReceiptDialogData,
        },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(AttachReceiptDialog);
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  afterEach(() => {
    http.verify();
    URL.createObjectURL = createObjectURL;
  });

  it('should offer only JPEG and PNG', () => {
    expect(
      element.querySelector<HTMLInputElement>('input[type=file]')?.accept
    ).toBe('image/jpeg,image/png');
  });

  it('should upload the file with its name and reload the transactions', async () => {
    const invalidate = vi.spyOn(
      TestBed.inject(QueryClient),
      'invalidateQueries'
    );
    await choose('bakery.png');

    attach().click();

    const request = http.expectOne({ method: 'POST', url: URL_ATTACH });
    expect(fileOf(request).name).toBe('bakery.png');
    expect(
      JSON.parse((request.request.body as FormData).get('payload') as string)
        .data
    ).toEqual({ transactionId: 't1' });

    request.flush({ data: TRANSACTION });
    expect(close).toHaveBeenCalledWith(true);
    // the receipts of the transaction belong to these keys
    expect(invalidate).toHaveBeenCalledWith({
      queryKey: ACCOUNT_TRANSACTIONS_KEYS.all(),
    });
    expect(invalidate).toHaveBeenCalledWith({
      queryKey: TRANSACTIONS_KEYS.all(),
    });
  });

  it('should only attach a chosen file', async () => {
    expect(attach().disabled).toBe(true);

    await choose('first.png');
    expect(attach().disabled).toBe(false);

    await remove('first.png');
    expect(attach().disabled).toBe(true);
    fixture.componentInstance.onAttach();
    http.expectNone(URL_ATTACH);

    await choose('second.png');
    attach().click();
    expect(fileOf(http.expectOne(URL_ATTACH)).name).toBe('second.png');
  });

  it('should send one request on a double click and show the progress', async () => {
    await choose('bakery.png');

    attach().click();
    attach().click();
    http.expectOne(URL_ATTACH);
    await fixture.whenStable();

    expect(attach().disabled).toBe(true);
    expect(text()).toContain('The receipt is being read.');
  });

  it('should show the message of the backend and allow another try', async () => {
    const invalidate = vi.spyOn(
      TestBed.inject(QueryClient),
      'invalidateQueries'
    );
    const message = 'The file is not a readable image.';
    await choose('photo.webp');
    attach().click();
    await fail(http.expectOne(URL_ATTACH), 400, { message });

    expect(element.querySelector('vx-api-error-box')?.textContent).toContain(
      message
    );
    expect(text()).toContain('photo.webp');
    expect(invalidate).toHaveBeenCalledExactlyOnceWith({
      queryKey: ACCOUNT_TRANSACTIONS_KEYS.receipts('a1', 't1'),
    });
    expect(close).not.toHaveBeenCalled();

    attach().click();
    await fixture.whenStable();
    expect(element.querySelector('vx-api-error-box')).toBeNull();
    http.expectOne(URL_ATTACH).flush({ data: TRANSACTION });
    expect(close).toHaveBeenCalledWith(true);
  });

  it('should drop the error with the file it is about', async () => {
    await choose('large.jpg');
    attach().click();
    await fail(http.expectOne(URL_ATTACH), 400, { message: 'Too large' });

    await remove('large.jpg');

    expect(element.querySelector('vx-api-error-box')).toBeNull();
  });

  it.each([
    [0, null, en.errors['server-not-available']],
    [403, null, en.errors['receipt-forbidden']],
    [403, { message: 'No access to the account' }, 'No access to the account'],
    [404, { message: 'No transaction found' }, 'No transaction found'],
    [413, null, en.errors['receipt-too-large']],
    [500, { message: '{"error": {}}' }, en.errors['receipt-not-processed']],
  ])('should explain the status %i', async (status, body, message) => {
    await choose('bakery.png');
    attach().click();
    const request = http.expectOne(URL_ATTACH);
    if (status === 0) {
      request.error(new ProgressEvent('error'));
      await fixture.whenStable();
    } else {
      await fail(request, status, body);
    }

    expect(
      element.querySelector('vx-notification-box')?.textContent?.trim()
    ).toContain(message);
  });
});
