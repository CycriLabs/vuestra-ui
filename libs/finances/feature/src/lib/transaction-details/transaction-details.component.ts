import {
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { provideDateFnsAdapter } from '@angular/material-date-fns-adapter';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { createPayload } from '@eam-js/backend/api';
import { Tag } from '@eam-js/components/tag';
import { Button } from '@eam-js/components/button';
import { DateTimeDisplayComponent } from '@eam-js/components/date-time-display';
import { FormFieldImports } from '@eam-js/components/form-field';
import { Icon } from '@eam-js/components/icon';
import { Input } from '@eam-js/components/input';
import { Select, SelectLabelDef } from '@eam-js/components/select';
import { TabImports } from '@eam-js/components/tabs';
import { ToastService } from '@eam-js/components/toast';
import { ApiError } from '@eam-js/core/http';
import { TranslocoDirective, TranslocoService } from '@eam-js/core/i18n';
import {
  AccountDto,
  TransactionDto,
  TransactionKinds,
} from '@eam-js/finances/api';
import { AccountTransactionsApiService } from '@eam-js/finances/data-access';
import {
  AccountOption,
  TransactionAmountComponent,
  TransactionCategory,
  TransactionStatusPipe,
} from '@eam-js/finances/ui';
import { EntityNotes } from '@eam-js/notes/shared';
import { TranslocoCurrencyPipe } from '@eam-js/core/l10n';
import { CategoriesStore } from '../categories.store';
import { injectTranslatedOptions } from '../utils';
import { TransactionAttachments } from './transaction-attachments';
import { TransactionTags } from './transaction-tags';

@Component({
  selector: 'transaction-details',
  imports: [
    TranslocoCurrencyPipe,
    TranslocoDirective,
    MatDatepickerModule,
    Tag,
    Button,
    DateTimeDisplayComponent,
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
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances'">
      <div class="flex flex-col gap-3 p-3">
        <div class="flex items-center gap-3">
          <span class="text-primary eamx-text-sm eamx-text-bold uppercase">
            {{ t('sec-transactions.details') }}
          </span>

          <div class="divider h-px grow"></div>

          <button eamxButton variant="none" (click)="closePanel.emit()">
            <eamx-icon>close</eamx-icon>
          </button>
        </div>

        <div class="flex items-center gap-3">
          <div>
            <transaction-amount [transaction]="transaction()" />
            <eamx-date-time
              class="eamx-text-muted-sm"
              [date]="transaction().issueDate"
            />
          </div>

          <div class="grow"></div>

          @if (transaction().status === 'DRAFT') {
            <button eamxButton variant="none" (click)="discard()">
              <eamx-icon>delete</eamx-icon>
            </button>
            <button eamxButton variant="none" (click)="apply()">
              <eamx-icon>check</eamx-icon>
            </button>
          }

          <eamx-tag [color]="transaction().status | transactionStatus: true">{{
            transaction().status | transactionStatus
          }}</eamx-tag>
        </div>

        <eamx-tab-group stretchTabs="true" [(selectedTab)]="selectedTab">
          <eamx-tab value="details" [label]="t('sec-transactions.tab-details')">
            <div class="flex flex-col gap-3 pt-3">
              <eamx-form-field class="w-full">
                <label eamxLabel for="account">
                  {{ t('sec-transactions.account') }}
                </label>
                <eamx-select
                  bindLabel="name"
                  disabled
                  id="account"
                  [items]="accounts()"
                  [placeholder]="t('sec-transactions.account')"
                  [value]="selectedAccount()"
                >
                  <ng-template eamxSelectLabel let-account>
                    <account-option [account]="account" />
                  </ng-template>
                </eamx-select>
              </eamx-form-field>

              <eamx-form-field class="w-full">
                <label eamxLabel for="kind">
                  {{ t('sec-transactions.type') }}
                </label>
                <eamx-select
                  bindValue="value"
                  disabled
                  id="kind"
                  [items]="kindOptions()"
                  [placeholder]="t('sec-transactions.type')"
                  [value]="transaction().kind"
                />
              </eamx-form-field>

              <eamx-form-field class="w-full">
                <label eamxLabel for="category">
                  {{ t('sec-transactions.category') }}
                </label>
                <eamx-select
                  bindLabel="name"
                  disabled
                  id="category"
                  [items]="categories()"
                  [placeholder]="t('sec-transactions.category')"
                  [value]="transaction().category"
                >
                  <ng-template eamxSelectLabel let-category>
                    <transaction-category [category]="category" />
                  </ng-template>
                </eamx-select>
              </eamx-form-field>

              <eamx-form-field class="w-full">
                <label eamxLabel for="merchant">
                  {{ t('sec-transactions.merchant') }}
                </label>
                <input
                  disabled
                  eamxInput
                  id="merchant"
                  type="text"
                  [placeholder]="t('sec-transactions.no-merchant')"
                  [value]="transaction().merchant?.name ?? ''"
                />
              </eamx-form-field>

              <eamx-form-field class="w-full">
                <label eamxLabel for="description">
                  {{ t('sec-transactions.description') }}
                </label>
                <input
                  disabled
                  eamxInput
                  id="description"
                  type="text"
                  [value]="transaction().description"
                />
              </eamx-form-field>

              <eamx-form-field class="w-full">
                <label eamxLabel for="amount">
                  {{ t('sec-transactions.amount') }}
                </label>
                <input
                  disabled
                  eamxInput
                  id="amount"
                  type="text"
                  [value]="
                    transaction().amount
                      | translocoCurrency
                        : 'symbol'
                        : {}
                        : transaction().currency
                  "
                />
              </eamx-form-field>

              <eamx-form-field class="w-full">
                <label eamxLabel for="issue-date">
                  {{ t('sec-transactions.issue-date') }}
                </label>
                <input
                  disabled
                  eamxInput
                  id="issue-date"
                  [matDatepicker]="datepicker"
                  [value]="transaction().issueDate"
                />
                <mat-datepicker #datepicker />
              </eamx-form-field>

              <div class="flex flex-col gap-1.5">
                <span eamxLabel>{{ t('sec-transactions.tags') }}</span>
                <transaction-tags [entryId]="transaction().id" />
              </div>

              <div class="flex items-center gap-3">
                <span
                  class="text-primary eamx-text-sm eamx-text-bold uppercase"
                >
                  {{ t('sec-transactions.items') }}
                </span>

                <div class="divider h-px grow"></div>
              </div>

              @for (item of transactionItems(); track item.id) {
                <eamx-form-field class="w-full">
                  <label eamxLabel for="category-{{ item.id }}">
                    {{ t('sec-transactions.category') }}
                  </label>
                  <eamx-select
                    bindLabel="name"
                    disabled
                    id="category-{{ item.id }}"
                    [items]="categories()"
                    [placeholder]="t('sec-transactions.category')"
                    [value]="item.category"
                  >
                    <ng-template eamxSelectLabel let-category>
                      <transaction-category [category]="category" />
                    </ng-template>
                  </eamx-select>
                </eamx-form-field>

                <eamx-form-field class="w-full">
                  <label eamxLabel for="description-{{ item.id }}">
                    {{ t('sec-transactions.description') }}
                  </label>
                  <input
                    disabled
                    eamxInput
                    id="description-{{ item.id }}"
                    type="text"
                    [value]="item.description || ''"
                  />
                </eamx-form-field>

                <eamx-form-field class="w-full">
                  <label eamxLabel for="amount-{{ item.id }}">
                    {{ t('sec-transactions.amount') }}
                  </label>
                  <input
                    disabled
                    eamxInput
                    id="amount-{{ item.id }}"
                    type="text"
                    [value]="
                      item.amount
                        | translocoCurrency
                          : 'symbol'
                          : {}
                          : transaction().currency
                    "
                  />
                </eamx-form-field>
              }

              <div class="flex items-center gap-3">
                <span
                  class="text-primary eamx-text-sm eamx-text-bold uppercase"
                >
                  {{ t('sec-transactions.attachments') }}
                </span>

                <div class="divider h-px grow"></div>
              </div>

              <transaction-attachments
                [account]="selectedAccount()"
                [transaction]="transaction()"
              />
            </div>
          </eamx-tab>

          <eamx-tab value="notes" [label]="t('sec-transactions.tab-notes')">
            <ng-template ngTabContent>
              <entity-notes
                businessModule="ACCOUNTING"
                businessType="ACCOUNT_TRANSACTION"
                class="block pt-3"
                [businessIdentifier]="transaction().id"
              />
            </ng-template>
          </eamx-tab>
        </eamx-tab-group>
      </div>
    </ng-container>
  `,
  providers: [provideDateFnsAdapter(), CategoriesStore],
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
  protected readonly selectedAccount = computed(() =>
    this.accounts().find(account => account.id === this.transaction().accountId)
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
