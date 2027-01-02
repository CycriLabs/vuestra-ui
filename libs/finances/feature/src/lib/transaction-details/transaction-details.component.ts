import {
  afterNextRender,
  Component,
  computed,
  inject,
  Injector,
  input,
  output,
  signal,
} from '@angular/core';
import { FormField, submit } from '@angular/forms/signals';
import { includesPermission } from '@vuestra/access/api';
import { createPayload } from '@vuestra/backend/api';
import { Tag } from '@vuestra/components/tag';
import { Button } from '@vuestra/components/button';
import { DatePicker } from '@vuestra/components/date-picker';
import {
  focusFirstInvalidField,
  FormFieldImports,
} from '@vuestra/components/form-field';
import { Icon } from '@vuestra/components/icon';
import { Input } from '@vuestra/components/input';
import { LoadingButtonDirective } from '@vuestra/components/loading-button';
import { NotificationBox } from '@vuestra/components/notification';
import { Select, SelectLabelDef } from '@vuestra/components/select';
import { SelectButtonImports } from '@vuestra/components/select-button';
import { TabImports } from '@vuestra/components/tabs';
import { ToastService } from '@vuestra/components/toast';
import { ApiError } from '@vuestra/core/http';
import { TranslocoDirective, TranslocoService } from '@vuestra/core/i18n';
import {
  AccountDto,
  TransactionDto,
  TransactionKinds,
} from '@vuestra/finances/api';
import { AccountTransactionsApiService } from '@vuestra/finances/data-access';
import {
  AccountOption,
  TransactionAmountComponent,
  TransactionCategory,
  TransactionStatusPipe,
  TransactionDate,
} from '@vuestra/finances/ui';
import { EntityNotes } from '@vuestra/notes/shared';
import { TranslocoCurrencyPipe } from '@vuestra/core/l10n';
import { parseISO } from 'date-fns';
import { lastValueFrom } from 'rxjs';
import { CategoriesStore } from '../categories.store';
import { injectTransactionsReload } from '../transactions-reload';
import { injectTranslatedOptions } from '../utils';
import { injectDraftTransactionForm } from './draft-transaction-form';
import { TransactionAttachments } from './transaction-attachments';
import { TransactionTags } from './transaction-tags';
import { TransactionTransfer } from './transaction-transfer';

@Component({
  selector: 'transaction-details',
  imports: [
    TranslocoCurrencyPipe,
    TranslocoDirective,
    DatePicker,
    Tag,
    Button,
    TransactionDate,
    FormField,
    FormFieldImports,
    Input,
    LoadingButtonDirective,
    NotificationBox,
    SelectButtonImports,
    Icon,
    Select,
    SelectLabelDef,
    TabImports,
    EntityNotes,
    AccountOption,
    TransactionAmountComponent,
    TransactionCategory,
    TransactionStatusPipe,
    TransactionAttachments,
    TransactionTags,
    TransactionTransfer,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances'">
      <div class="flex flex-col gap-3 p-3">
        <div class="flex items-center gap-3">
          <span class="text-primary text-sm font-bold uppercase">
            {{ t('sec-transactions.details') }}
          </span>

          <div class="divider h-px grow"></div>

          <button
            variant="none"
            vxButton
            [attr.aria-label]="t('actions.close')"
            (click)="closePanel.emit()"
          >
            <vx-icon>close</vx-icon>
          </button>
        </div>

        <div class="flex items-center gap-3">
          <div>
            <transaction-amount [transaction]="transaction()" />
            <transaction-date
              class="text-muted-foreground text-sm"
              [transaction]="transaction()"
            />
          </div>

          <div class="grow"></div>

          @if (editable()) {
            <button
              variant="none"
              vxButton
              [attr.aria-label]="t('actions.discard-draft')"
              (click)="discard()"
            >
              <vx-icon>delete</vx-icon>
            </button>
            <button
              variant="none"
              vxButton
              [attr.aria-label]="t('actions.apply-draft')"
              [disabled]="hasChanges()"
              (click)="apply()"
            >
              <vx-icon>check</vx-icon>
            </button>
          }

          <vx-tag [color]="transaction().status | transactionStatus: true">{{
            transaction().status | transactionStatus
          }}</vx-tag>
        </div>

        <vx-tab-group stretchTabs="true" [(selectedTab)]="selectedTab">
          <vx-tab value="details" [label]="t('sec-transactions.tab-details')">
            <div class="flex flex-col gap-3 pt-3">
              <vx-form-field class="w-full">
                <label for="account" vxLabel>
                  {{ t('sec-transactions.account') }}
                </label>
                <vx-select
                  bindLabel="name"
                  disabled
                  id="account"
                  [items]="accounts()"
                  [placeholder]="t('sec-transactions.account')"
                  [value]="selectedAccount()"
                >
                  <ng-template let-account vxSelectLabel>
                    <account-option [account]="account" />
                  </ng-template>
                </vx-select>
              </vx-form-field>

              <transaction-transfer
                class="empty:hidden"
                [accounts]="accounts()"
                [transaction]="transaction()"
              />

              <vx-form-field class="w-full">
                <label for="kind" vxLabel>
                  {{ t('sec-transactions.type') }}
                </label>
                <vx-select
                  bindValue="value"
                  disabled
                  id="kind"
                  [items]="kindOptions()"
                  [placeholder]="t('sec-transactions.type')"
                  [value]="transaction().kind"
                />
              </vx-form-field>

              <vx-form-field class="w-full">
                <label for="category" vxLabel>
                  {{ t('sec-transactions.category') }}
                </label>
                <vx-select
                  bindLabel="name"
                  disabled
                  id="category"
                  [items]="categories()"
                  [placeholder]="t('sec-transactions.category')"
                  [value]="transaction().category"
                >
                  <ng-template let-category vxSelectLabel>
                    <transaction-category [category]="category" />
                  </ng-template>
                </vx-select>
              </vx-form-field>

              <vx-form-field class="w-full">
                <label for="merchant" vxLabel>
                  {{ t('sec-transactions.merchant') }}
                </label>
                <input
                  disabled
                  id="merchant"
                  type="text"
                  vxInput
                  [placeholder]="t('sec-transactions.no-merchant')"
                  [value]="transaction().merchant?.name ?? ''"
                />
              </vx-form-field>

              <vx-form-field class="w-full">
                <label for="description" vxLabel>
                  {{ t('sec-transactions.description') }}
                </label>
                @if (editable()) {
                  <input
                    form="draft-transaction"
                    id="description"
                    type="text"
                    vxInput
                    [formField]="draft.fields.description"
                  />
                } @else {
                  <input
                    disabled
                    id="description"
                    type="text"
                    vxInput
                    [value]="transaction().description"
                  />
                }
              </vx-form-field>

              @if (editable()) {
                <vx-select-button
                  class="self-start"
                  [attr.aria-label]="t('sec-transaction-dialog.direction')"
                  [formField]="draft.fields.direction"
                >
                  <vx-select-button-option value="EXPENSE">
                    {{ t('sec-transaction-dialog.expense') }}
                  </vx-select-button-option>
                  <vx-select-button-option value="INCOME">
                    {{ t('sec-transaction-dialog.income') }}
                  </vx-select-button-option>
                </vx-select-button>
              }

              <!-- the event bubbles, so the form has the new amount already -->
              <vx-form-field class="w-full" (input)="draft.onAmountInput()">
                <label for="amount" vxLabel>
                  {{ t('sec-transactions.amount') }}
                </label>
                @if (editable()) {
                  <input
                    form="draft-transaction"
                    id="amount"
                    step=".01"
                    type="number"
                    vxInput
                    [formField]="draft.fields.amount"
                  />
                } @else {
                  <input
                    disabled
                    id="amount"
                    type="text"
                    vxInput
                    [value]="
                      transaction().amount
                        | translocoCurrency
                          : 'symbol'
                          : {}
                          : transaction().currency
                    "
                  />
                }
                @if (editable()) {
                  <vx-hint>
                    {{ t('sec-transaction-dialog.amount-hint') }}
                  </vx-hint>
                }
              </vx-form-field>

              <vx-form-field class="w-full">
                <label for="issue-date" vxLabel>
                  {{ t('sec-transactions.issue-date') }}
                </label>
                @if (editable()) {
                  <vx-date-picker
                    id="issue-date"
                    [formField]="draft.fields.date"
                  />
                } @else {
                  <vx-date-picker disabled id="issue-date" [value]="date()" />
                }
              </vx-form-field>

              <div class="flex flex-col gap-1.5">
                <span vxLabel>{{ t('sec-transactions.tags') }}</span>
                <transaction-tags
                  [entryId]="transaction().id"
                  [readonly]="!canEdit()"
                />
              </div>

              <div class="flex items-center gap-3">
                <span class="text-primary text-sm font-bold uppercase">
                  {{ t('sec-transactions.items') }}
                </span>

                <div class="divider h-px grow"></div>
              </div>

              @if (editable() && draft.imbalance(); as imbalance) {
                <vx-notification-box type="warning">
                  {{
                    t('sec-transactions.items-unbalanced', {
                      sum:
                        imbalance.sum
                        | translocoCurrency
                          : 'symbol'
                          : {}
                          : transaction().currency,
                      amount:
                        imbalance.amount
                        | translocoCurrency
                          : 'symbol'
                          : {}
                          : transaction().currency,
                      difference:
                        imbalance.difference
                        | translocoCurrency
                          : 'symbol'
                          : {}
                          : transaction().currency,
                    })
                  }}
                </vx-notification-box>
              }

              @for (item of transactionItems(); track item.id) {
                <vx-form-field class="w-full">
                  <label for="category-{{ item.id }}" vxLabel>
                    {{ t('sec-transactions.category') }}
                  </label>
                  <vx-select
                    bindLabel="name"
                    disabled
                    id="category-{{ item.id }}"
                    [items]="categories()"
                    [placeholder]="t('sec-transactions.category')"
                    [value]="item.category"
                  >
                    <ng-template let-category vxSelectLabel>
                      <transaction-category [category]="category" />
                    </ng-template>
                  </vx-select>
                </vx-form-field>

                <vx-form-field class="w-full">
                  <label for="description-{{ item.id }}" vxLabel>
                    {{ t('sec-transactions.description') }}
                  </label>
                  <input
                    disabled
                    id="description-{{ item.id }}"
                    type="text"
                    vxInput
                    [value]="item.description || ''"
                  />
                </vx-form-field>

                <vx-form-field class="w-full">
                  <label for="amount-{{ item.id }}" vxLabel>
                    {{ t('sec-transactions.amount') }}
                  </label>
                  @if (editable() && draft.amountField(item.id); as field) {
                    <input
                      form="draft-transaction"
                      id="amount-{{ item.id }}"
                      step=".01"
                      type="number"
                      vxInput
                      [formField]="field"
                      (input)="draft.onItemInput()"
                    />
                  } @else {
                    <input
                      disabled
                      id="amount-{{ item.id }}"
                      type="text"
                      vxInput
                      [value]="
                        item.amount
                          | translocoCurrency
                            : 'symbol'
                            : {}
                            : transaction().currency
                      "
                    />
                  }
                </vx-form-field>
              }

              <div class="flex items-center gap-3">
                <span class="text-primary text-sm font-bold uppercase">
                  {{ t('sec-transactions.attachments') }}
                </span>

                <div class="divider h-px grow"></div>
              </div>

              <transaction-attachments
                [readonly]="!canEdit()"
                [transaction]="transaction()"
              />
            </div>
          </vx-tab>

          <vx-tab value="notes" [label]="t('sec-transactions.tab-notes')">
            <ng-template ngTabContent>
              <entity-notes
                businessModule="ACCOUNTING"
                businessType="ACCOUNT_TRANSACTION"
                class="block pt-3"
                [businessIdentifier]="transaction().id"
              />
            </ng-template>
          </vx-tab>
        </vx-tab-group>

        @if (hasChanges()) {
          <!-- the fields above belong to this form by its id -->
          <form
            class="sticky bottom-0 flex justify-end gap-2 border-t bg-(--side-panel-background) py-3"
            id="draft-transaction"
            novalidate
            (submit)="save($event)"
          >
            <button
              type="button"
              variant="outline"
              vx-button
              [disabled]="saving()"
              (click)="draft.reset()"
            >
              {{ t('dialog.cancel') }}
            </button>
            <button
              type="submit"
              vx-button
              [disabled]="saving()"
              [loading]="saving()"
            >
              {{ t('dialog.update') }}
            </button>
          </form>
        }
      </div>
    </ng-container>
  `,
  providers: [CategoriesStore],
})
export class TransactionDetailsComponent {
  readonly accounts = input.required<AccountDto[]>();
  readonly transaction = input.required<TransactionDto>();
  /** Called after applying or discarding, to reload what is not a query. */
  readonly transactionUpdate = input<(transaction: TransactionDto) => void>();

  readonly closePanel = output<void>();

  private readonly toastService = inject(ToastService);
  private readonly transloco = inject(TranslocoService);
  private readonly categoriesStore = inject(CategoriesStore);
  private readonly service = inject(AccountTransactionsApiService);
  private readonly injector = inject(Injector);
  private readonly reloadTransactions = injectTransactionsReload();

  protected readonly categories = this.categoriesStore.entities;
  protected readonly date = computed(() => parseISO(this.transaction().date));
  protected readonly selectedAccount = computed(() =>
    this.accounts().find(account => account.id === this.transaction().accountId)
  );
  /** Whether the user may change the transactions of the account. */
  protected readonly canEdit = computed(() =>
    includesPermission(this.selectedAccount()?.myPermission, 'WRITE')
  );
  /** Only drafts do not count for the balance yet and can be corrected. */
  protected readonly editable = computed(
    () => this.canEdit() && this.transaction().status === 'DRAFT'
  );
  protected readonly draft = injectDraftTransactionForm(this.transaction);
  protected readonly hasChanges = computed(
    () => this.editable() && this.draft.hasChanges()
  );
  protected readonly saving = computed(() => this.draft.fields().submitting());
  protected readonly transactionItems = computed(
    () => this.transaction().items || []
  );
  protected readonly kindOptions = injectTranslatedOptions(
    TransactionKinds,
    'finances.transaction-kinds'
  );
  protected readonly selectedTab = signal('details');

  save(event: Event) {
    event.preventDefault();

    submit(this.draft.fields, {
      action: async () => {
        try {
          const transaction = await lastValueFrom(
            this.service.updateDraftTransaction(
              this.transaction().accountId,
              createPayload(this.draft.request())
            )
          );
          this.draft.onSaved(transaction);
          this.reloadTransactions();
        } catch (error) {
          this.toastService.error({
            title: this.transloco.translate(
              'finances.errors.update-transaction'
            ),
            message: (error as ApiError).message,
          });
        }
      },
      onInvalid: field => {
        // the field can only be focused once its tab is shown
        this.selectedTab.set('details');
        afterNextRender(() => focusFirstInvalidField(field), {
          injector: this.injector,
        });
      },
    });
  }

  apply() {
    const account = this.selectedAccount();
    if (account) {
      this.service
        .applyDraftTransaction(
          account.id,
          createPayload({ transactionId: this.transaction().id })
        )
        .subscribe({
          next: transaction => this.onStatusChanged(transaction),
          error: (error: ApiError) =>
            this.toastService.error({
              title: this.transloco.translate(
                'finances.errors.transaction-not-applied'
              ),
              message: error.message,
            }),
        });
    }
  }

  discard() {
    const account = this.selectedAccount();
    if (account) {
      this.service
        .discardDraftTransaction(
          account.id,
          createPayload({ transactionId: this.transaction().id })
        )
        .subscribe({
          next: transaction => this.onStatusChanged(transaction),
          error: (error: ApiError) =>
            this.toastService.error({
              title: this.transloco.translate(
                'finances.errors.transaction-not-discarded'
              ),
              message: error.message,
            }),
        });
    }
  }

  private onStatusChanged(transaction: TransactionDto) {
    this.reloadTransactions();
    this.transactionUpdate()?.(transaction);
  }
}
