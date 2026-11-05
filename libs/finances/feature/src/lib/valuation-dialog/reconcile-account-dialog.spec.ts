import {
  HttpTestingController,
  TestRequest,
} from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DIALOG_DATA, DialogRef } from '@vuestra/components/dialog';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { AccountDto } from '@vuestra/finances/api';
import en from '../../i18n/en.json';
import {
  ReconcileAccountDialog,
  ReconcileAccountDialogData,
} from './reconcile-account-dialog';

const PREVIEW_URL =
  'https://api.cycrilabs.com/api/business/query/accounting/accounts/account-1/valuations/reconciliation';

const ACCOUNT = {
  id: 'account-1',
  name: 'Checking',
  currency: 'EUR',
  balance: 1000,
} as AccountDto;

describe('ReconcileAccountDialog', () => {
  let fixture: ComponentFixture<ReconcileAccountDialog>;
  let element: HTMLElement;
  let httpController: HttpTestingController;

  const previews = () =>
    httpController.match(request => request.url === PREVIEW_URL);
  const nextPreview = async (): Promise<TestRequest> => {
    let request: TestRequest | undefined;
    // the preview waits for a real debounce timer, which takes longer than the
    // default 1s of waitFor on a busy machine, e.g. under parallel CI load
    await vi.waitFor(
      () => {
        [request] = previews();
        expect(request).toBeDefined();
      },
      { timeout: 5000 }
    );
    return request as TestRequest;
  };
  const type = (selector: string, value: string) => {
    const field = element.querySelector<HTMLInputElement | HTMLTextAreaElement>(
      selector
    ) as HTMLInputElement | HTMLTextAreaElement;
    field.value = value;
    field.dispatchEvent(new Event('input'));
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        ReconcileAccountDialog,
        TranslocoTestingModule.forRoot({
          langs: { en: { finances: en } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideHttpTesting(),
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
        { provide: DialogRef, useValue: { close: vi.fn() } },
        {
          provide: DIALOG_DATA,
          useValue: { account: ACCOUNT } satisfies ReconcileAccountDialogData,
        },
      ],
    }).compileComponents();

    httpController = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(ReconcileAccountDialog);
    element = fixture.nativeElement;

    // The pending preview keeps the fixture unstable, so poll for it instead.
    const initial = await nextPreview();
    expect(initial.request.params.get('balance')).toBe('1000');
    initial.flush({ date: '2026-10-27', calculatedBalance: 1000 });
  });

  afterEach(() => httpController.verify());

  it('reloads the preview when the balance changes', async () => {
    type('#reconcile-balance', '1200');

    const request = await nextPreview();
    expect(request.request.params.get('balance')).toBe('1200');
    request.flush({ date: '2026-10-27', calculatedBalance: 1000 });
  });

  it('does not reload the preview when the notes change', async () => {
    type('#reconcile-notes', 'Bank statement October');
    await fixture.whenStable();

    await new Promise(resolve => setTimeout(resolve, 600));
    expect(previews()).toHaveLength(0);
  });
});
