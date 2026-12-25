import {
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { includesPermission } from '@vuestra/access/api';
import { createPayload } from '@vuestra/backend/api';
import { Tag } from '@vuestra/components/tag';
import { Button } from '@vuestra/components/button';
import { DatePicker } from '@vuestra/components/date-picker';
import { FormFieldImports } from '@vuestra/components/form-field';
import { Icon } from '@vuestra/components/icon';
import { Input } from '@vuestra/components/input';
import { Select, SelectLabelDef } from '@vuestra/components/select';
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
import { CategoriesStore } from '../categories.store';
import { injectTranslatedOptions } from '../utils';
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
    FormFieldImports,
    Input,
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

          @if (canEdit() && transaction().status === 'DRAFT') {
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
                <input
                  disabled
                  id="description"
                  type="text"
                  vxInput
                  [value]="transaction().description"
                />
              </vx-form-field>

              <vx-form-field class="w-full">
                <label for="amount" vxLabel>
                  {{ t('sec-transactions.amount') }}
                </label>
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
              </vx-form-field>

              <vx-form-field class="w-full">
                <label for="issue-date" vxLabel>
                  {{ t('sec-transactions.issue-date') }}
                </label>
                <vx-date-picker disabled id="issue-date" [value]="date()" />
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
                </vx-form-field>
              }

              <div class="flex items-center gap-3">
                <span class="text-primary text-sm font-bold uppercase">
                  {{ t('sec-transactions.attachments') }}
                </span>

                <div class="divider h-px grow"></div>
              </div>

              <transaction-attachments
                [account]="selectedAccount()"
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
      </div>
    </ng-container>
  `,
  providers: [CategoriesStore],
})
export class TransactionDetailsComponent {
  readonly accounts = input.required<AccountDto[]>();
  readonly transaction = input.required<TransactionDto>();
  readonly transactionUpdate = input<(transaction: TransactionDto) => void>();

  readonly closePanel = output<void>();

  private readonly toastService = inject(ToastService);
  private readonly transloco = inject(TranslocoService);
  private readonly categoriesStore = inject(CategoriesStore);
  private readonly service = inject(AccountTransactionsApiService);

  protected readonly categories = this.categoriesStore.entities;
  protected readonly date = computed(() => parseISO(this.transaction().date));
  protected readonly selectedAccount = computed(() =>
    this.accounts().find(account => account.id === this.transaction().accountId)
  );
  /** Whether the user may change the transactions of the account. */
  protected readonly canEdit = computed(() =>
    includesPermission(this.selectedAccount()?.myPermission, 'WRITE')
  );
  protected readonly transactionItems = computed(
    () => this.transaction().items || []
  );
  protected readonly kindOptions = injectTranslatedOptions(
    TransactionKinds,
    'finances.transaction-kinds'
  );
  protected readonly selectedTab = signal('details');

  apply() {
    const account = this.selectedAccount();
    if (account) {
      this.service
        .applyDraftTransaction(
          account.id,
          createPayload({ transactionId: this.transaction().id })
        )
        .subscribe({
          next: transaction => {
            this.transactionUpdate()?.(transaction);
          },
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
        .subscribe(transaction => {
          this.transactionUpdate()?.(transaction);
        });
    }
  }
}
