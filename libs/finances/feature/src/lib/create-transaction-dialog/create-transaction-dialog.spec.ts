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
  beforeEach(() => {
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
  });

  it('should send the picked day without a time', async () => {
    const dialog = TestBed.createComponent(
      CreateTransactionDialog
    ).componentInstance;
    dialog['model'].update(model => ({
      ...model,
      description: 'Groceries',
      amount: 20,
      // the date picker returns the start of the picked day
      date: new Date(2026, 11, 22),
    }));

    dialog.onCreate(new Event('submit'));

    const http = TestBed.inject(HttpTestingController);
    const request = await vi.waitFor(() =>
      http.expectOne(({ method }) => method === 'POST')
    );
    expect(JSON.stringify(request.request.body)).toContain(
      '"date":"2026-12-22"'
    );
  });

  it('should start the next transaction without the errors of the empty fields', async () => {
    const fixture = TestBed.createComponent(CreateTransactionDialog);
    const dialog = fixture.componentInstance;
    fixture.detectChanges();
    dialog['checked'].set(true);
    dialog['model'].update(model => ({
      ...model,
      description: 'Groceries',
      amount: 20,
    }));

    dialog.onCreate(new Event('submit'));

    const http = TestBed.inject(HttpTestingController);
    const request = await vi.waitFor(() =>
      http.expectOne(({ method }) => method === 'POST')
    );
    request.flush({ data: {} });

    expect(dialog['form'].description().value()).toBe('');
    expect(dialog['form'].description().touched()).toBe(false);
  });

  it('should start the next transaction without the message of an earlier failed save', async () => {
    const fixture = TestBed.createComponent(CreateTransactionDialog);
    const dialog = fixture.componentInstance;
    fixture.detectChanges();
    dialog['checked'].set(true);
    dialog['model'].update(model => ({
      ...model,
      description: 'Groceries',
      amount: 20,
    }));
    const http = TestBed.inject(HttpTestingController);

    dialog.onCreate(new Event('submit'));
    const failed = await vi.waitFor(() =>
      http.expectOne(({ method }) => method === 'POST')
    );
    failed.flush(null, { status: 500, statusText: 'Internal Server Error' });
    expect(dialog.error()).not.toBe('');

    dialog.onCreate(new Event('submit'));
    const saved = await vi.waitFor(() =>
      http.expectOne(({ method }) => method === 'POST')
    );
    saved.flush({ data: {} });

    expect(dialog.error()).toBe('');
  });

  it('should connect the description with its label', () => {
    const fixture = TestBed.createComponent(CreateTransactionDialog);
    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('label[for="description"]')).not.toBeNull();
    expect(element.querySelector('input#description')).not.toBeNull();
  });
});
