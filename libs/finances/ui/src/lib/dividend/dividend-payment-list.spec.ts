import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { HttpConfiguration, MODULE_CONFIGS } from '@vuestra/core/http';
import { provideL10n } from '@vuestra/core/l10n';
import { DividendPaymentDto } from '@vuestra/finances/api';
import { DividendPaymentList } from './dividend-payment-list';

const PAYMENTS: DividendPaymentDto[] = [
  {
    month: '2026-09',
    type: 'RECEIVED',
    securityId: 'ibm',
    ticker: 'IBM',
    name: 'IBM',
    paymentDate: '2026-09-10',
    quantity: 10,
    amountPerShare: 1.68,
    securityCurrency: 'USD',
    net: 13,
    gross: 15.27,
    netEstimated: false,
  },
  {
    month: '2026-12',
    type: 'ANNOUNCED',
    securityId: 'ibm',
    ticker: 'IBM',
    name: 'IBM',
    exDate: '2026-11-10',
    paymentDate: '2026-12-10',
    quantity: 10,
    amountPerShare: 1.69,
    securityCurrency: 'USD',
    net: 13.06,
    gross: 15.36,
    netEstimated: false,
  },
  {
    month: '2026-12',
    type: 'ESTIMATED',
    securityId: 'msft',
    ticker: 'MSFT',
    name: 'Microsoft',
    exDate: '2026-11-19',
    paymentDate: '2026-12-11',
    quantity: 5,
    amountPerShare: 0.91,
    securityCurrency: 'USD',
    net: 4.14,
    gross: 4.14,
    netEstimated: true,
  },
];

describe('DividendPaymentList', () => {
  let fixture: ComponentFixture<DividendPaymentList>;

  const rows = () =>
    [
      ...(fixture.nativeElement as HTMLElement).querySelectorAll(
        '[data-test="payment"]'
      ),
    ].map(row => ({
      type: row.querySelector('[data-test="type"]')?.textContent?.trim(),
      amount: row.querySelector('[data-test="amount"]')?.textContent?.trim(),
      text: row.textContent?.replace(/\s+/g, ' ').trim(),
    }));

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [
        DividendPaymentList,
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              finances: {
                'sec-dividends': {
                  payments: {
                    types: {
                      RECEIVED: 'Received',
                      ANNOUNCED: 'Announced',
                      ESTIMATED: 'Estimated',
                    },
                    'per-share': '{{quantity}} × {{amount}}',
                    'ex-date': 'ex {{date}}',
                    'net-estimated': 'before taxes',
                    none: 'No dividends in this year',
                    'none-in-month': 'No dividends in this month',
                  },
                },
              },
            },
          },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
      providers: [
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
        HttpConfiguration,
        {
          provide: MODULE_CONFIGS,
          useValue: { moduleName: 'api', url: 'http://localhost:3333' },
          multi: true,
        },
      ],
    });
    fixture = TestBed.createComponent(DividendPaymentList);
    fixture.componentRef.setInput('payments', PAYMENTS);
    fixture.componentRef.setInput('currency', 'EUR');
    await fixture.whenStable();
  });

  it('lists the payments with type and net amount', () => {
    expect(rows().map(({ type, amount }) => [type, amount])).toEqual([
      ['Received', '€13.00'],
      ['Announced', '€13.06'],
      ['Estimated', '€4.14'],
    ]);
  });

  it('shows date, quantity, amount per share and ex date', () => {
    expect(rows()[0].text).toMatch(/Sep 10, 2026 · 10 × \$1\.68/);
    expect(rows()[0].text).not.toMatch(/ex /);
    expect(rows()[1].text).toMatch(/ex Nov 10, 2026/);
  });

  it('marks net amounts without derived taxes', () => {
    expect(rows()[2].text).toMatch(/before taxes/);
    expect(rows()[1].text).not.toMatch(/before taxes/);
  });

  it('shows the gross amounts', async () => {
    fixture.componentRef.setInput('mode', 'gross');
    await fixture.whenStable();

    expect(rows().map(({ amount }) => amount)).toEqual([
      '€15.27',
      '€15.36',
      '€4.14',
    ]);
    expect(rows()[2].text).not.toMatch(/before taxes/);
  });

  it('filters the payments by month', async () => {
    fixture.componentRef.setInput('month', '2026-12');
    await fixture.whenStable();

    expect(rows().map(({ type }) => type)).toEqual(['Announced', 'Estimated']);
  });

  it('shows an empty month', async () => {
    fixture.componentRef.setInput('month', '2026-01');
    await fixture.whenStable();

    expect(rows()).toEqual([]);
    expect(fixture.nativeElement.textContent).toMatch(
      /No dividends in this month/
    );
  });

  it('shows an empty year', async () => {
    fixture.componentRef.setInput('payments', []);
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toMatch(
      /No dividends in this year/
    );
  });
});
