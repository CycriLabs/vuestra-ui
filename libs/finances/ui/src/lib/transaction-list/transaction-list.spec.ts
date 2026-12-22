import { TestBed } from '@angular/core/testing';
import { provideI18n } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { TransactionDto } from '@vuestra/finances/api';
import { of } from 'rxjs';
import { TransactionList } from './transaction-list';

const transaction = (id: string, accountId: string) =>
  ({
    id,
    accountId,
    kind: 'STANDARD',
    status: 'CONFIRMED',
    description: id,
    amount: -5,
    currency: 'EUR',
    date: '2026-12-20',
    items: [],
  }) as unknown as TransactionDto;

describe('TransactionList', () => {
  function setup(inputs: Record<string, unknown>) {
    TestBed.configureTestingModule({
      providers: [
        provideI18n({
          config: {
            availableLangs: ['en'],
            defaultLang: 'en',
            missingHandler: { logMissingKey: false },
          },
          loader: class {
            getTranslation = () => of({});
          },
        }),
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
      ],
    });
    const fixture = TestBed.createComponent(TransactionList);
    const all = {
      transactions: [],
      total: 0,
      pageSize: 10,
      pageIndex: 0,
      paginated: false,
      categories: [],
      ...inputs,
    };
    Object.entries(all).forEach(([name, value]) =>
      fixture.componentRef.setInput(name, value)
    );
    return fixture;
  }

  it('should offer categories only in accounts the user may change', async () => {
    const fixture = setup({
      transactions: [transaction('t1', 'mine'), transaction('t2', 'shared')],
      writableAccountIds: new Set(['mine']),
    });
    await fixture.whenStable();

    const pickers = Array.from<Element>(
      fixture.nativeElement.querySelectorAll('transaction-list-item')
    ).map(row => !!row.querySelector('transaction-category-picker'));
    expect(pickers).toEqual([true, false]);
  });

  it('should offer adding a transaction only if possible', async () => {
    const fixture = setup({ canAdd: false });
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('button')).toBeNull();

    fixture.componentRef.setInput('canAdd', true);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('button')).not.toBeNull();
  });
});
