import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import {
  expectRequest,
  provideHttpTesting,
  settleFixture,
} from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import {
  AccountDto,
  TransactionDto,
  TransactionKind,
  TransferDto,
} from '@vuestra/finances/api';
import en from '../../i18n/en.json';
import { TransactionTransfer } from './transaction-transfer';

const TRANSFERS_URL =
  'https://api.cycrilabs.com/api/business/query/accounting/transfers';

const ACCOUNTS = [
  { id: 'a1', name: 'Giro', type: 'DEPOSITORY', currency: 'EUR' },
  { id: 'a2', name: 'Savings', type: 'DEPOSITORY', currency: 'USD' },
] as AccountDto[];

const transaction = (
  id: string,
  accountId: string,
  amount: number,
  kind: TransactionKind = 'FUNDS_MOVEMENT'
) => ({ id, accountId, amount, kind, currency: 'USD' }) as TransactionDto;

const OUTFLOW = transaction('t1', 'a1', -100);
const INFLOW = transaction('t2', 'a2', 110);

describe('TransactionTransfer', () => {
  let fixture: ComponentFixture<TransactionTransfer>;
  let element: HTMLElement;
  let httpController: HttpTestingController;

  const text = () => element.textContent?.replace(/\s+/g, ' ').trim() ?? '';

  function render(current: TransactionDto) {
    fixture = TestBed.createComponent(TransactionTransfer);
    fixture.componentRef.setInput('accounts', ACCOUNTS);
    fixture.componentRef.setInput('transaction', current);
    element = fixture.nativeElement;
  }

  async function renderWith(
    current: TransactionDto,
    transfers: Partial<TransferDto>[]
  ) {
    render(current);
    const request = await expectRequest(
      `${TRANSFERS_URL}?transactionId=${current.id}`
    );
    request.flush({ data: transfers });
    await settleFixture(fixture);
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: { finances: en } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideHttpTesting(),
        provideRouter([]),
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
      ],
    });
    httpController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpController.verify());

  it('should show the destination of an outflow', async () => {
    await renderWith(OUTFLOW, [
      {
        status: 'CONFIRMED',
        outflowTransaction: OUTFLOW,
        inflowTransaction: INFLOW,
      },
    ]);

    expect(text()).toContain('Transfer to');
    expect(text()).toContain('110');
    expect(text()).not.toContain('Suggested');
    const link = element.querySelector('a');
    expect(link?.textContent?.trim()).toBe('Savings');
    expect(link?.getAttribute('href')).toBe('/finances/accounts/a2');
  });

  it('should show the source of an inflow', async () => {
    await renderWith(INFLOW, [
      {
        status: 'PENDING',
        outflowTransaction: OUTFLOW,
        inflowTransaction: INFLOW,
      },
    ]);

    expect(text()).toContain('Transfer from');
    expect(text()).toContain('Suggested');
    expect(element.querySelector('a')?.textContent?.trim()).toBe('Giro');
  });

  it.each([
    [OUTFLOW, { outflowTransaction: OUTFLOW }, 'Transfer to'],
    [INFLOW, { inflowTransaction: INFLOW }, 'Transfer from'],
  ])(
    'should name an account that is not shared',
    async (current, transfer, label) => {
      await renderWith(current, [{ status: 'CONFIRMED', ...transfer }]);

      expect(text()).toBe(`${label} Account not shared with you`);
      expect(element.querySelector('a')).toBeNull();
    }
  );

  it('should show nothing without a transfer', async () => {
    await renderWith(OUTFLOW, []);

    expect(text()).toBe('');
  });

  it('should not look for a transfer of a standard transaction', async () => {
    render(transaction('t3', 'a1', -5, 'STANDARD'));
    await settleFixture(fixture);

    expect(text()).toBe('');
  });
});
