import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DIALOG_DATA, DialogRef } from '@vuestra/components/dialog';
import { expectRequest, provideHttpTesting } from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { AccountDto } from '@vuestra/finances/api';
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

  beforeEach(async () => {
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
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
        { provide: DialogRef, useValue: { close: vi.fn() } },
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
});
