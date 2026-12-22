import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { DIALOG_DATA, DialogRef } from '@vuestra/components/dialog';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { AccountDto } from '@vuestra/finances/api';
import en from '../../i18n/en.json';
import {
  CreateTransactionDialog,
  CreateTransactionDialogData,
} from './create-transaction-dialog';

const ACCOUNT = {
  id: 'account-1',
  name: 'Checking',
  currency: 'EUR',
} as AccountDto;

describe('CreateTransactionDialog', () => {
  it('should send the picked day as local time', async () => {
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
          useValue: { entity: ACCOUNT } satisfies CreateTransactionDialogData,
        },
      ],
    });
    const dialog = TestBed.createComponent(
      CreateTransactionDialog
    ).componentInstance;
    dialog['model'].update(model => ({
      ...model,
      description: 'Groceries',
      amount: 20,
      // the date picker returns the start of the picked day
      issueDate: new Date(2026, 11, 22),
    }));

    dialog.onCreate(new Event('submit'));

    const http = TestBed.inject(HttpTestingController);
    const request = await vi.waitFor(() =>
      http.expectOne(({ method }) => method === 'POST')
    );
    expect(JSON.stringify(request.request.body)).toContain(
      '"issueDate":"2026-12-22T00:00:00"'
    );
  });
});
