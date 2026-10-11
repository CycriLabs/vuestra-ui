import { DecimalPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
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
import { Badge } from '@eam-js/components/badge';
import { Button } from '@eam-js/components/button';
import { DateTimeDisplayComponent } from '@eam-js/components/date-time-display';
import { Dialog } from '@eam-js/components/dialog';
import { EmptyState } from '@eam-js/components/empty-state';
import { FormFieldImports } from '@eam-js/components/form-field';
import { Icon } from '@eam-js/components/icon';
import { Input } from '@eam-js/components/input';
import { SelectComponent } from '@eam-js/components/select';
import { ToastService } from '@eam-js/components/toast';
import { HttpError } from '@eam-js/core/http';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { createPayload } from '@eam-js/core/processes';
import {
  AccountDto,
  TransactionDto,
  TransactionType,
  TransactionTypeNames,
} from '@eam-js/finances/api';
import { AccountTransactionsApiService } from '@eam-js/finances/data-access';
import {
  TransactionAmountComponent,
  TransactionStatusPipe,
} from '@eam-js/finances/ui';
import { truthy } from '@eam-js/utilities/rxjs';
import { map } from 'rxjs';
import {
  AttachReceiptDialog,
  AttachReceiptDialogData,
} from '../attach-receipt-dialog';
import { CategoriesStore } from '../categories.store';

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
    SelectComponent,
    TransactionAmountComponent,
    TransactionStatusPipe,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances'">
      <div class="flex flex-col gap-3 p-3">
        <div class="flex items-center gap-3">
          <span class="text-primary vx-text-sm vx-text-bold uppercase">
            {{ t('sec-transactions.details') }}
          </span>

          <div class="divider h-px grow"></div>

          <button variant="none" vxButton (click)="closePanel.emit()">
            <vx-icon>close</vx-icon>
          </button>
        </div>

        <div class="flex items-center gap-3">
          <div>
            <transaction-amount [transaction]="transaction()" />
            <vx-date-time
              class="vx-text-muted-sm"
              [date]="transaction().issueDate"
            />
          </div>

          <div class="grow"></div>

          @if (transaction().status === 'DRAFT') {
            <button variant="none" vxButton (click)="discard()">
              <vx-icon>delete</vx-icon>
            </button>
            <button variant="none" vxButton (click)="apply()">
              <vx-icon>check</vx-icon>
            </button>
          }

          <vx-badge
            [color]="transaction().status | transactionStatus: true"
            [label]="transaction().status | transactionStatus"
          />
        </div>

        <vx-select
          bindLabel="name"
          disabled
          [items]="accounts()"
          [placeholder]="t('sec-transactions.account')"
          [value]="selectedAccount()"
        />

        <vx-select
          bindValue="value"
          disabled
          [items]="typeOptions"
          [placeholder]="t('sec-transactions.type')"
          [value]="transaction().type"
        />

        <vx-select
          bindLabel="name"
          disabled
          [items]="categories()"
          [placeholder]="t('sec-transactions.category')"
          [value]="transaction().category"
        />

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
            step=".01"
            type="number"
            vxInput
            [value]="transaction().amount | number: '1.2-2'"
          />
        </vx-form-field>

        <vx-form-field class="w-full">
          <label for="issue-date" vxLabel>
            {{ t('sec-transactions.issue-date') }}
          </label>
          <input
            disabled
            id="issue-date"
            vxInput
            [matDatepicker]="datepicker"
            [value]="transaction().issueDate"
          />
          <mat-datepicker #datepicker />
        </vx-form-field>

        <div class="flex items-center gap-3">
          <span class="text-primary vx-text-sm vx-text-bold uppercase">
            {{ t('sec-transactions.items') }}
          </span>

          <div class="divider h-px grow"></div>
        </div>

        @for (item of transactionItems(); track item.id) {
          <vx-select
            bindLabel="name"
            disabled
            [items]="categories()"
            [placeholder]="t('sec-transactions.category')"
            [value]="item.category"
          />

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
              step=".01"
              type="number"
              vxInput
              [value]="item.amount | number: '1.2-2'"
            />
          </vx-form-field>
        }

        <div class="flex items-center gap-3">
          <span class="text-primary vx-text-sm vx-text-bold uppercase">
            {{ t('sec-transactions.attachments') }}
          </span>

          <div class="divider h-px grow"></div>
        </div>

        @if (!attachments.hasValue() || attachments.value().length === 0) {
          <vx-empty-state
            [text]="t('sec-transactions.no-attachments-description')"
            [title]="t('sec-transactions.no-attachments')"
          >
            <ng-container slot="actions">
              <button vxButton (click)="attachReceipt()">
                <vx-icon>add</vx-icon>
              </button>
            </ng-container>
          </vx-empty-state>
        }

        @if (attachments.hasValue() && attachments.value().length !== 0) {
          <div class="flex flex-wrap">
            @for (attachment of attachments.value(); track attachment.id) {
              <div
                aria-disabled="true"
                class="mr-3 mb-3 flex cursor-pointer flex-col items-center"
                (click)="download(attachment.id)"
                (keyup.enter)="download(attachment.id)"
              >
                <vx-icon>attach_file</vx-icon>
                <span class="vx-text-xs">{{ attachment.displayName }}</span>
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
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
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
  protected readonly typeOptions = Object.values(TransactionType).map(type => ({
    value: type,
    label: TransactionTypeNames[type],
  }));
  protected readonly image = signal<SafeUrl | null>(null);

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
          error: (error: HttpError) =>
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
