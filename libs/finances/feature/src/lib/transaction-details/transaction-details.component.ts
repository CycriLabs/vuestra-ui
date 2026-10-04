import { DecimalPipe } from '@angular/common';
import {
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { provideDateFnsAdapter } from '@angular/material-date-fns-adapter';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { AttachmentsApiService } from '@eam-js/attachments/data-access';
import { createPayload } from '@eam-js/backend/api';
import { Badge } from '@eam-js/components/badge';
import { Button } from '@eam-js/components/button';
import { DateTimeDisplayComponent } from '@eam-js/components/date-time-display';
import { Dialog } from '@eam-js/components/dialog';
import { EmptyState } from '@eam-js/components/empty-state';
import { FormFieldImports } from '@eam-js/components/form-field';
import { Icon } from '@eam-js/components/icon';
import { Input } from '@eam-js/components/input';
import { Select } from '@eam-js/components/select';
import { TabImports } from '@eam-js/components/tabs';
import { ToastService } from '@eam-js/components/toast';
import { ApiError } from '@eam-js/core/http';
import { TranslocoDirective } from '@eam-js/core/i18n';
import {
  AccountDto,
  TransactionDto,
  TransactionKinds,
  TransactionKindNames,
} from '@eam-js/finances/api';
import { AccountTransactionsApiService } from '@eam-js/finances/data-access';
import {
  TransactionAmountComponent,
  TransactionStatusPipe,
} from '@eam-js/finances/ui';
import { EntityNotes } from '@eam-js/notes/shared';
import { truthy } from '@eam-js/utilities/rxjs';
import { map } from 'rxjs';
import {
  AttachReceiptDialog,
  AttachReceiptDialogData,
} from '../attach-receipt-dialog';
import { CategoriesStore } from '../categories.store';
import { TransactionTags } from './transaction-tags';

@Component({
  selector: 'transaction-details',
  imports: [
    DecimalPipe,
    TranslocoDirective,
    MatDatepickerModule,
    Badge,
    Button,
    DateTimeDisplayComponent,
    EmptyState,
    FormFieldImports,
    Input,
    Icon,
    Select,
    TabImports,
    EntityNotes,
    TransactionAmountComponent,
    TransactionStatusPipe,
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

          <eamx-badge
            [color]="transaction().status | transactionStatus: true"
            [label]="transaction().status | transactionStatus"
          />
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
                />
              </eamx-form-field>

              <eamx-form-field class="w-full">
                <label eamxLabel for="kind">
                  {{ t('sec-transactions.type') }}
                </label>
                <eamx-select
                  bindValue="value"
                  disabled
                  id="kind"
                  [items]="kindOptions"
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
                  step=".01"
                  type="number"
                  [value]="transaction().amount | number: '1.2-2'"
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
                  />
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
                    step=".01"
                    type="number"
                    [value]="item.amount | number: '1.2-2'"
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

              @if (
                !attachments.hasValue() || attachments.value().length === 0
              ) {
                <eamx-empty-state
                  [text]="t('sec-transactions.no-attachments-description')"
                  [title]="t('sec-transactions.no-attachments')"
                >
                  <ng-container slot="actions">
                    <button eamxButton (click)="attachReceipt()">
                      <eamx-icon>add</eamx-icon>
                    </button>
                  </ng-container>
                </eamx-empty-state>
              }

              @if (attachments.hasValue() && attachments.value().length !== 0) {
                <div class="flex flex-wrap">
                  @for (
                    attachment of attachments.value();
                    track attachment.id
                  ) {
                    <div
                      aria-disabled="true"
                      class="mr-3 mb-3 flex cursor-pointer flex-col items-center"
                      (click)="download(attachment.id)"
                      (keyup.enter)="download(attachment.id)"
                    >
                      <eamx-icon>attach_file</eamx-icon>
                      <span class="eamx-text-xs">{{
                        attachment.displayName
                      }}</span>
                    </div>
                  }
                </div>
              }

              @if (image()) {
                <div class="flex justify-center">
                  <img alt="Attachment" class="w-full" [src]="image()" />
                </div>
              }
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

  private readonly sanitizer = inject(DomSanitizer);
  private readonly dialogService = inject(Dialog);
  private readonly toastService = inject(ToastService);
  private readonly categoriesStore = inject(CategoriesStore);
  private readonly service = inject(AccountTransactionsApiService);

  protected readonly categories = this.categoriesStore.entities;
  protected readonly selectedAccount = computed(() =>
    this.accounts().find(account => account.id === this.transaction().accountId)
  );
  protected readonly transactionItems = computed(
    () => this.transaction().items || []
  );
  protected readonly kindOptions = TransactionKinds.map(kind => ({
    value: kind,
    label: TransactionKindNames[kind],
  }));
  protected readonly image = signal<SafeUrl | null>(null);
  protected readonly selectedTab = signal('details');

  // TODO: rework this part
  private readonly attachmentsService = inject(AttachmentsApiService);
  attachments = rxResource({
    defaultValue: [],
    params: () => ({
      transaction: this.transaction(),
    }),
    stream: ({ params }) =>
      this.attachmentsService
        .read({
          businessType: 'ACCOUNT_TRANSACTION',
          businessIdentifier: params.transaction.id,
        })
        .pipe(map(response => response.data)),
  });

  download(id: string): void {
    this.attachmentsService.download(id).subscribe(attachment => {
      const url = window.URL.createObjectURL(attachment);
      this.image.set(this.sanitizer.bypassSecurityTrustUrl(url));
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
          next: transaction => {
            if (this.transactionUpdate()) {
              this.transactionUpdate()!(transaction);
            }
          },
          error: (error: ApiError) =>
            this.toastService.error({
              title: 'Transaction not applied',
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
          if (this.transactionUpdate()) {
            this.transactionUpdate()!(transaction);
          }
        });
    }
  }

  attachReceipt() {
    this.dialogService
      .open<boolean, AttachReceiptDialogData>(AttachReceiptDialog, {
        data: {
          account: this.selectedAccount(),
          transaction: this.transaction(),
        },
      })
      .closed.pipe(truthy())
      .subscribe(() => this.attachments.reload());
  }
}
