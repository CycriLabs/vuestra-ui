import { Component, input, signal } from '@angular/core';
import {
  HttpTestingController,
  TestRequest,
} from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { processErrorMapper } from '@vuestra/backend/api';
import { ToastService } from '@vuestra/components/toast';
import { provideHttpErrorMappers, QueryClient } from '@vuestra/core/http';
import {
  expectRequest,
  provideHttpTesting,
  settleFixture,
} from '@vuestra/core/http/testing';
import { TranslocoService, TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { AccountDto, TransactionDto } from '@vuestra/finances/api';
import {
  ACCOUNT_TRANSACTIONS_KEYS,
  ACCOUNTS_KEYS,
  BUDGETS_KEYS,
  REPORTS_KEYS,
  TRANSACTIONS_KEYS,
} from '@vuestra/finances/data-access';
import { EntityNotes } from '@vuestra/notes/shared';
import { MockInstance } from 'vitest';
import de from '../../i18n/de.json';
import en from '../../i18n/en.json';
import { CategoriesStore } from '../categories.store';
import { TransactionAttachments } from './transaction-attachments';
import { TransactionDetailsComponent } from './transaction-details.component';
import { TransactionTags } from './transaction-tags';
import { TransactionTransfer } from './transaction-transfer';

const UPDATE_URL =
  'https://api.cycrilabs.com/api/business/command/accounting/accounts/a1/transactions/update-draft-transaction';

const COMMAND_URL =
  'https://api.cycrilabs.com/api/business/command/accounting/accounts/a1/transactions';

const account = (myPermission: string) =>
  ({
    id: 'a1',
    name: 'Giro',
    type: 'DEPOSITORY',
    currency: 'EUR',
    myPermission,
  }) as AccountDto;

/** A supermarket receipt with a discount, booked as an expense. */
const DRAFT = {
  id: 't1',
  accountId: 'a1',
  kind: 'STANDARD',
  status: 'DRAFT',
  description: 'Supermarket',
  amount: -12,
  date: '2026-12-30',
  currency: 'EUR',
  items: [
    { id: 'i1', description: 'Bread', amount: -14.5 },
    { id: 'i2', description: 'Discount', amount: 2.5 },
  ],
} as TransactionDto;

const SINGLE = {
  ...DRAFT,
  id: 't2',
  items: [{ id: 'i3', description: 'Supermarket', amount: -12 }],
} as TransactionDto;

/** Replaces the sections that load their own data. */
@Component({ selector: 'transaction-tags', template: '' })
class TagsStub {
  readonly entryId = input<string>();
  readonly readonly = input<boolean>();
}
@Component({ selector: 'transaction-transfer', template: '' })
class TransferStub {
  readonly accounts = input<unknown>();
  readonly transaction = input<unknown>();
}
@Component({ selector: 'transaction-attachments', template: '' })
class AttachmentsStub {
  readonly readonly = input<boolean>();
  readonly transaction = input<unknown>();
}
@Component({ selector: 'entity-notes', template: '' })
class NotesStub {
  readonly businessModule = input<string>();
  readonly businessType = input<string>();
  readonly businessIdentifier = input<string>();
}

describe('TransactionDetailsComponent', () => {
  let fixture: ComponentFixture<TransactionDetailsComponent>;
  let element: HTMLElement;
  const toastError = vi.fn();

  const field = (id: string) =>
    element.querySelector<HTMLInputElement>(`#${id}`) as HTMLInputElement;
  const button = (name: string) =>
    [...element.querySelectorAll('button')].find(
      candidate =>
        candidate.textContent?.trim() === name ||
        candidate.getAttribute('aria-label') === name
    ) as HTMLButtonElement;
  const message = () =>
    element
      .querySelector('vx-notification-box')
      ?.textContent?.replace(/\s+/g, ' ') ?? '';
  const errorOf = (id: string) =>
    field(id).closest('vx-form-field')?.querySelector('vx-error');

  async function render(transaction: TransactionDto, permission = 'WRITE') {
    fixture = TestBed.createComponent(TransactionDetailsComponent);
    fixture.componentRef.setInput('accounts', [account(permission)]);
    element = fixture.nativeElement;
    document.body.append(element);
    await show(transaction);
  }

  async function show(transaction: TransactionDto) {
    fixture.componentRef.setInput('transaction', transaction);
    fixture.detectChanges();
    await settleFixture(fixture);
  }

  async function type(id: string, value: string) {
    field(id).value = value;
    field(id).dispatchEvent(new Event('input', { bubbles: true }));
    await settleFixture(fixture);
  }

  async function click(target: HTMLElement) {
    target.click();
    await settleFixture(fixture);
  }

  const choose = (name: string) =>
    click(
      [
        ...element.querySelectorAll<HTMLElement>('vx-select-button-option'),
      ].find(option => option.textContent?.trim() === name) as HTMLElement
    );

  /** Saves and returns the request with the changes that were sent. */
  async function save() {
    button('Save').click();
    const request = await expectRequest(UPDATE_URL);
    return { request, data: request.request.body.data };
  }

  /** Answers as the backend does for a transaction that is no draft any more. */
  async function refuse(request: TestRequest) {
    request.flush(
      {
        data: { code: 'VALIDATION_ERROR', message: 'Not a draft' },
        metadata: {},
      },
      { status: 400, statusText: 'Bad Request' }
    );
    await settleFixture(fixture);
  }

  /** Nothing is sent, and the form stays as it is. */
  async function expectNotSent() {
    await click(button('Save'));
    TestBed.inject(HttpTestingController).expectNone(UPDATE_URL);
  }

  beforeEach(() => {
    toastError.mockReset();
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              finances: en,
              formErrors: { required: 'Required', min: 'Min' },
            },
            de: { finances: de },
          },
          translocoConfig: {
            availableLangs: ['en', 'de'],
            defaultLang: 'en',
            reRenderOnLangChange: true,
          },
          preloadLangs: true,
        }),
      ],
      providers: [
        provideHttpTesting(),
        provideHttpErrorMappers(processErrorMapper),
        provideL10n({ langToLocaleMapping: { en: 'en-US', de: 'de-DE' } }),
        { provide: ToastService, useValue: { error: toastError } },
      ],
    });
    TestBed.overrideComponent(TransactionDetailsComponent, {
      remove: {
        imports: [
          TransactionTags,
          TransactionTransfer,
          TransactionAttachments,
          EntityNotes,
        ],
        providers: [CategoriesStore],
      },
      add: {
        imports: [TagsStub, TransferStub, AttachmentsStub, NotesStub],
        providers: [
          { provide: CategoriesStore, useValue: { entities: signal([]) } },
        ],
      },
    });
  });

  afterEach(() => element.remove());

  describe('editable fields', () => {
    const EDITABLE = ['description', 'amount', 'issue-date', 'amount-i1'];

    it('should be enabled for a draft with write permission', async () => {
      await render(DRAFT);

      for (const id of EDITABLE) {
        expect(field(id).disabled, id).toBe(false);
        expect(element.querySelector(`label[for="${id}"]`), id).not.toBeNull();
      }
      expect(
        element.querySelector('[role="radiogroup"]')?.getAttribute('aria-label')
      ).toBe('Direction');
      expect(field('amount').value).toBe('12');
      expect(field('amount-i1').value).toBe('14.5');
      expect(field('amount-i2').value).toBe('-2.5');
    });

    it.each([
      ['a final transaction', 'FINAL', 'WRITE'],
      ['a discarded transaction', 'DISCARD', 'WRITE'],
      ['a draft without write permission', 'DRAFT', 'READ'],
    ])('should be read-only for %s', async (_, status, permission) => {
      await render({ ...DRAFT, status } as TransactionDto, permission);

      for (const id of EDITABLE) {
        expect(field(id).disabled, id).toBe(true);
      }
      expect(element.querySelector('[role="radiogroup"]')).toBeNull();
      expect(field('amount').value).toBe('-€12.00');
      expect(button('Apply draft')).toBeUndefined();
    });

    it('should leave the other fields read-only for a draft', async () => {
      await render(DRAFT);

      expect(field('merchant').disabled).toBe(true);
      expect(field('description-i1').disabled).toBe(true);
      const selects = [
        ...element.querySelectorAll<HTMLElement>('vx-select [role="combobox"]'),
      ];
      // account, kind, category and the categories of both items
      expect(selects).toHaveLength(5);
      for (const select of selects) {
        expect(select.getAttribute('aria-disabled')).toBe('true');
      }
    });
  });

  describe('saving', () => {
    it('should offer to save only if something was changed', async () => {
      await render(DRAFT);
      expect(button('Save')).toBeUndefined();
      expect(button('Cancel')).toBeUndefined();

      await type('description', 'Bakery');
      expect(button('Save')).toBeDefined();
      expect(button('Cancel')).toBeDefined();

      await type('description', 'Supermarket');
      expect(button('Save')).toBeUndefined();
    });

    it('should send only the changed values', async () => {
      await render(DRAFT);
      await type('issue-date', '12/28/2026');
      await type('description', ' Bakery ');

      expect((await save()).data).toEqual({
        transactionId: 't1',
        date: '2026-12-28',
        description: 'Bakery',
      });
    });

    it('should send only the items whose amount changed', async () => {
      await render(DRAFT);
      await type('amount-i2', '-3');

      expect((await save()).data).toEqual({
        transactionId: 't1',
        items: [{ id: 'i2', amount: 3 }],
      });
    });

    it('should send an expense as a negative amount', async () => {
      await render(DRAFT);
      await type('amount', '20');

      expect((await save()).data).toEqual({ transactionId: 't1', amount: -20 });
    });

    it('should send an income as positive, with all items', async () => {
      await render(DRAFT);
      await choose('Income');

      expect((await save()).data).toEqual({
        transactionId: 't1',
        amount: 12,
        items: [
          { id: 'i1', amount: 14.5 },
          { id: 'i2', amount: -2.5 },
        ],
      });
    });

    it('should show the saved values and reload the transactions', async () => {
      const invalidate = vi.spyOn(
        TestBed.inject(QueryClient),
        'invalidateQueries'
      );
      await render(DRAFT);
      await type('description', 'Bakery');
      const { request } = await save();
      fixture.detectChanges();
      expect(button('Save').disabled).toBe(true);

      request.flush({ data: { ...DRAFT, description: 'Bakery' } });
      await settleFixture(fixture);

      expect(field('description').value).toBe('Bakery');
      expect(button('Save')).toBeUndefined();
      expect(button('Apply draft').disabled).toBe(false);
      expect(invalidate).toHaveBeenCalledWith({
        queryKey: TRANSACTIONS_KEYS.all(),
      });
    });

    it('should keep what was typed if the request fails', async () => {
      await render(DRAFT);
      await type('description', 'Bakery');
      const { request } = await save();

      await refuse(request);

      expect(toastError).toHaveBeenCalledWith({
        title: en.errors['update-transaction'],
        message: 'Not a draft',
      });
      expect(field('description').value).toBe('Bakery');
      expect(button('Save').disabled).toBe(false);
    });
  });

  describe.each([
    {
      action: 'Apply draft',
      url: `${COMMAND_URL}/apply-draft-transaction`,
      status: 'FINAL',
      error: 'transaction-not-applied',
    },
    {
      action: 'Discard draft',
      url: `${COMMAND_URL}/discard-draft-transaction`,
      status: 'DISCARD',
      error: 'transaction-not-discarded',
    },
  ] as const)('$action', ({ action, url, status, error }) => {
    const answer = { ...DRAFT, status } as TransactionDto;
    const transactionUpdate = vi.fn();
    let invalidate: MockInstance<QueryClient['invalidateQueries']>;

    beforeEach(() => {
      transactionUpdate.mockReset();
      invalidate = vi.spyOn(TestBed.inject(QueryClient), 'invalidateQueries');
    });

    /** Clicks the action and returns its request. */
    async function start() {
      button(action).click();
      const request = await expectRequest(url);
      expect(request.request.body.data).toEqual({ transactionId: 't1' });
      expect(invalidate).not.toHaveBeenCalled();
      return request;
    }

    it('should reload everything calculated from the transactions', async () => {
      await render(DRAFT);
      (await start()).flush({ data: answer });
      await settleFixture(fixture);

      expect(invalidate.mock.calls.map(([filters]) => filters)).toEqual(
        [
          ACCOUNT_TRANSACTIONS_KEYS,
          TRANSACTIONS_KEYS,
          ACCOUNTS_KEYS,
          REPORTS_KEYS,
          BUDGETS_KEYS,
        ].map(keys => ({ queryKey: keys.all() }))
      );
      expect(toastError).not.toHaveBeenCalled();
    });

    it('should call transactionUpdate', async () => {
      await render(DRAFT);
      fixture.componentRef.setInput('transactionUpdate', transactionUpdate);
      (await start()).flush({ data: answer });
      await settleFixture(fixture);

      expect(transactionUpdate).toHaveBeenCalledExactlyOnceWith(answer);
      expect(invalidate).toHaveBeenCalled();
    });

    it('should only show a message if it fails', async () => {
      await render(DRAFT);
      fixture.componentRef.setInput('transactionUpdate', transactionUpdate);
      await refuse(await start());

      expect(toastError).toHaveBeenCalledExactlyOnceWith({
        title: en.errors[error],
        message: 'Not a draft',
      });
      expect(invalidate).not.toHaveBeenCalled();
      expect(transactionUpdate).not.toHaveBeenCalled();
      expect(button('Apply draft')).toBeDefined();
      expect(button('Discard draft')).toBeDefined();
    });
  });

  describe('a failed discard', () => {
    it('should keep what was typed', async () => {
      await render(DRAFT);
      await type('description', 'Bakery');
      button('Discard draft').click();
      await refuse(
        await expectRequest(`${COMMAND_URL}/discard-draft-transaction`)
      );

      expect(toastError).toHaveBeenCalledOnce();
      expect(field('description').value).toBe('Bakery');
      expect(button('Save').disabled).toBe(false);
      expect(button('Apply draft')).toBeDefined();
      expect(button('Discard draft')).toBeDefined();
    });
  });

  describe('a single item', () => {
    it('should follow the amount and be sent with it', async () => {
      await render(SINGLE);
      await type('amount', '20');

      expect(field('amount-i3').value).toBe('20');
      expect((await save()).data).toEqual({
        transactionId: 't2',
        amount: -20,
        items: [{ id: 'i3', amount: -20 }],
      });
    });

    it('should no longer follow once it was changed', async () => {
      await render(SINGLE);
      await type('amount-i3', '11');
      await type('amount', '20');

      expect(field('amount-i3').value).toBe('11');
      expect((await save()).data.items).toEqual([{ id: 'i3', amount: -11 }]);
    });

    it('should be sent with the shown amount if it is unchanged', async () => {
      await render(SINGLE);
      await type('amount-i3', '12');
      await type('amount', '20');

      expect((await save()).data.items).toEqual([{ id: 'i3', amount: -12 }]);
    });

    it('should get its own amount back with the one of the transaction', async () => {
      await render({
        ...SINGLE,
        items: [{ ...SINGLE.items[0], amount: -10 }],
      });
      await type('amount', '20');
      await type('amount', '12');

      expect(field('amount-i3').value).toBe('10');
      expect(button('Save')).toBeUndefined();
    });
  });

  describe('invalid values', () => {
    it.each([
      ['description', '', 'Required'],
      ['description', '  ', 'Required'],
      ['issue-date', '', 'Required'],
      ['amount', '', 'Required'],
      ['amount', '0', 'Min'],
      ['amount-i1', '', 'Required'],
    ])('should not send %s "%s"', async (id, value, error) => {
      await render(DRAFT);
      await type(id, value);
      await expectNotSent();

      expect(errorOf(id)?.textContent).toBe(error);
      expect(document.activeElement).toBe(field(id));
    });

    it('should limit the length of the description', async () => {
      await render(DRAFT);
      expect(field('description').maxLength).toBe(255);
    });

    it('should treat a text that is no date as a change', async () => {
      await render(DRAFT);
      await type('issue-date', 'someday');

      expect(button('Apply draft').disabled).toBe(true);
      await expectNotSent();
      await click(button('Cancel'));
      expect(field('issue-date').value).toBe('12/30/2026');
      expect(button('Cancel')).toBeUndefined();
    });
  });

  describe('items that do not add up', () => {
    it('should be explained until they do', async () => {
      await render({ ...DRAFT, amount: -15 });
      expect(message()).toContain('add up to €12.00');
      expect(message()).toContain('transaction is €15.00');
      expect(message()).toContain('Difference: €3.00');

      await type('amount-i1', '16');
      expect(message()).toContain('Difference: €1.50');

      await type('amount-i1', '17.5');
      expect(message()).toBe('');
    });

    it('should ignore the rounding of floating point numbers', async () => {
      await render({
        ...DRAFT,
        amount: -0.3,
        items: [
          { ...DRAFT.items[0], amount: -0.1 },
          { ...DRAFT.items[1], amount: -0.2 },
        ],
      });

      expect(message()).toBe('');
    });

    it('should not be explained for a final transaction', async () => {
      await render({ ...DRAFT, amount: -15, status: 'FINAL' });
      expect(message()).toBe('');
    });
  });

  describe('unsaved changes', () => {
    it('should block applying the draft', async () => {
      await render(DRAFT);
      expect(button('Apply draft').disabled).toBe(false);

      await type('amount', '20');
      expect(button('Apply draft').disabled).toBe(true);
    });

    it('should be restored by cancelling', async () => {
      await render(SINGLE);
      await choose('Income');
      await type('description', '');
      await type('amount-i3', '1');
      await type('issue-date', '12/28/2026');
      await click(button('Cancel'));

      expect(field('description').value).toBe('Supermarket');
      expect(errorOf('description')).toBeNull();
      expect(field('amount-i3').value).toBe('12');
      expect(field('issue-date').value).toBe('12/30/2026');
      expect(
        element.querySelector('[aria-checked="true"]')?.textContent?.trim()
      ).toBe('Expense');
      expect(button('Save')).toBeUndefined();

      await type('amount', '20');
      expect(field('amount-i3').value).toBe('20');
    });

    it('should be discarded by another transaction', async () => {
      await render(DRAFT);
      await type('description', '');
      await show(SINGLE);

      expect(field('description').value).toBe('Supermarket');
      expect(button('Save')).toBeUndefined();
    });

    it('should stay when the same transaction is loaded again', async () => {
      await render(DRAFT);
      await type('description', 'Bakery');
      await show({ ...DRAFT, date: '2026-12-29' });

      expect(field('description').value).toBe('Bakery');
      expect(field('issue-date').value).toBe('12/29/2026');
      expect((await save()).data).toEqual({
        transactionId: 't1',
        description: 'Bakery',
      });
    });

    it('should stay when they are no valid value yet', async () => {
      await render(DRAFT);
      await type('issue-date', '12/');
      await show({ ...DRAFT });

      expect(field('issue-date').value).toBe('12/');
      expect(button('Apply draft').disabled).toBe(true);
    });

    it('should stay when the language changes', async () => {
      await render({ ...DRAFT, amount: -15 });
      await type('description', 'Bakery');
      TestBed.inject(TranslocoService).setActiveLang('de');
      await settleFixture(fixture);

      expect(message()).toContain('Differenz: 3,00');
      expect(button('Speichern')).toBeDefined();
      expect(field('description').value).toBe('Bakery');
    });
  });
});
