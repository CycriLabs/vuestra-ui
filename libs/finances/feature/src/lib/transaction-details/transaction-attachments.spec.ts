import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PermissionsService } from '@vuestra/access/data-access';
import {
  AttachmentList,
  AttachmentListItem,
  AttachmentViewerDialog,
} from '@vuestra/attachments/shared';
import { queryErrorMapper } from '@vuestra/backend/api';
import { Dialog } from '@vuestra/components/dialog';
import { ToastService } from '@vuestra/components/toast';
import { provideHttpErrorMappers, QueryClient } from '@vuestra/core/http';
import {
  expectRequest,
  provideHttpTesting,
  settleFixture,
} from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { TransactionDto, TransactionReceiptDto } from '@vuestra/finances/api';
import { ACCOUNT_TRANSACTIONS_KEYS } from '@vuestra/finances/data-access';
import { firstValueFrom } from 'rxjs';
import en from '../../i18n/en.json';
import { AttachReceiptDialog } from '../attach-receipt-dialog';
import { TransactionAttachments } from './transaction-attachments';

const RECEIPTS_URL =
  'https://api.cycrilabs.com/api/business/query/accounting/accounts/a1/transactions/t1/receipts';

const TRANSACTION = { id: 't1', accountId: 'a1' } as TransactionDto;
const RECEIPT: TransactionReceiptDto = {
  id: 'r1',
  displayName: 'bakery.png',
  originalName: 'bakery.png',
  mimeType: 'image/png',
  size: 2048,
  creator: 'alice@example.com',
  created: '2026-12-30T10:00:00Z',
};

describe('TransactionAttachments', () => {
  let fixture: ComponentFixture<TransactionAttachments>;
  let element: HTMLElement;
  const allowed = signal(true);
  const open = vi.fn();
  const toastError = vi.fn();

  const text = () => element.textContent?.replace(/\s+/g, ' ') ?? '';
  const attach = () =>
    [...element.querySelectorAll('button')].find(button =>
      button.textContent?.includes('Attach receipt')
    );
  /** The requested action of the list, whose menu is tested there. */
  const list = () =>
    fixture.debugElement.query(
      node => node.componentInstance instanceof AttachmentList
    ).componentInstance as AttachmentList;

  function render(readonly = false) {
    fixture = TestBed.createComponent(TransactionAttachments);
    fixture.componentRef.setInput('transaction', TRANSACTION);
    fixture.componentRef.setInput('readonly', readonly);
    element = fixture.nativeElement;
    fixture.detectChanges();
  }

  async function renderWith(
    receipts: TransactionReceiptDto[],
    readonly = false
  ) {
    render(readonly);
    (await expectRequest(RECEIPTS_URL)).flush({ data: receipts });
    await settleFixture(fixture);
  }

  beforeEach(() => {
    allowed.set(true);
    open.mockReset();
    toastError.mockReset();
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              finances: en,
              attachments: { 'no-attachments': 'No attachments yet' },
            },
          },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
      providers: [
        provideHttpTesting(),
        provideHttpErrorMappers(queryErrorMapper),
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
        { provide: PermissionsService, useValue: { has: () => allowed() } },
        { provide: Dialog, useValue: { open } },
        { provide: ToastService, useValue: { error: toastError } },
      ],
    });
    // the i18n scope requires the environment config, which is not needed here
    TestBed.overrideComponent(AttachmentList, { set: { providers: [] } });
  });

  it('should show a loading state without the button', () => {
    render();

    expect(element.querySelector('vx-skeleton')).not.toBeNull();
    expect(text()).not.toContain('No attachments yet');
    expect(attach()).toBeUndefined();
  });

  it('should allow to attach a receipt to a transaction without one', async () => {
    await renderWith([]);

    expect(text()).toContain('No attachments yet');
    attach()?.click();
    expect(open).toHaveBeenCalledWith(AttachReceiptDialog, {
      data: { transaction: TRANSACTION },
    });
  });

  it('should hide the button without the permission', async () => {
    allowed.set(false);
    await renderWith([]);

    expect(text()).toContain('No attachments yet');
    expect(attach()).toBeUndefined();
  });

  it('should hide the button when read-only', async () => {
    await renderWith([], true);

    expect(attach()).toBeUndefined();
  });

  it('should show the receipt instead of the button once attached', async () => {
    await renderWith([]);
    expect(attach()).toBeDefined();

    void TestBed.inject(QueryClient).invalidateQueries({
      queryKey: ACCOUNT_TRANSACTIONS_KEYS.all(),
    });
    (await expectRequest(RECEIPTS_URL)).flush({ data: [RECEIPT] });
    await settleFixture(fixture);

    expect(text()).toContain('bakery.png');
    expect(text()).toContain('2 KB');
    expect(attach()).toBeUndefined();
  });

  it('should show an error instead of the empty state', async () => {
    render();
    (await expectRequest(RECEIPTS_URL)).flush(
      { message: 'No transaction found' },
      { status: 404, statusText: 'Not Found' }
    );
    await settleFixture(fixture);

    expect(element.querySelector('vx-api-error-box')?.textContent).toContain(
      'No transaction found'
    );
    expect(text()).not.toContain('No attachments yet');
    expect(attach()).toBeUndefined();
  });

  it('should preview the file of the receipt', async () => {
    await renderWith([RECEIPT]);

    list().open.emit(RECEIPT as AttachmentListItem);

    expect(open.mock.calls[0][0]).toBe(AttachmentViewerDialog);
    const { attachment, loader } = open.mock.calls[0][1].data;
    const file = new Blob(['content']);
    const loaded = firstValueFrom(loader(attachment));
    (await expectRequest(`${RECEIPTS_URL}/r1/download`)).flush(file);
    expect(await loaded).toBe(file);
  });

  it('should download the file under its name', async () => {
    const createObjectURL = URL.createObjectURL;
    const revokeObjectURL = URL.revokeObjectURL;
    URL.createObjectURL = () => 'blob:receipt';
    URL.revokeObjectURL = () => undefined;
    let name = '';
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(function (this: HTMLAnchorElement) {
        name = this.download;
      });
    await renderWith([RECEIPT]);

    list().download.emit(RECEIPT as AttachmentListItem);
    (await expectRequest(`${RECEIPTS_URL}/r1/download`)).flush(new Blob(['a']));

    expect(name).toBe('bakery.png');
    click.mockRestore();
    URL.createObjectURL = createObjectURL;
    URL.revokeObjectURL = revokeObjectURL;
  });

  it('should explain a failed download', async () => {
    await renderWith([RECEIPT]);

    list().download.emit(RECEIPT as AttachmentListItem);
    (await expectRequest(`${RECEIPTS_URL}/r1/download`)).flush(
      new Blob(['{}']),
      { status: 404, statusText: 'Not Found' }
    );

    expect(toastError).toHaveBeenCalledWith({
      title: en.errors['load-attachment'],
      message: en.errors['receipt-not-found'],
    });
  });
});
