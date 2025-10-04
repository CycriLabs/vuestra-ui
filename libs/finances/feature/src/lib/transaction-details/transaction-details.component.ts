import { DecimalPipe } from '@angular/common';
import { HttpParams } from '@angular/common/http';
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
import { FormsModule } from '@angular/forms';
import { provideDateFnsAdapter } from '@angular/material-date-fns-adapter';
import { MatIconButton, MatMiniFabButton } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { AttachmentsApiService } from '@eam-js/attachments/data-access';
import { DateTimeDisplayComponent } from '@eam-js/components/date-time-display';
import { EmptyState } from '@eam-js/components/empty-state';
import { LabelComponent } from '@eam-js/components/label';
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
    FormsModule,
    TranslocoDirective,
    MatDatepickerModule,
    MatDialogModule,
    MatFormField,
    MatIconButton,
    MatIcon,
    MatInput,
    MatLabel,
    MatMiniFabButton,
    DateTimeDisplayComponent,
    EmptyState,
    LabelComponent,
    SelectComponent,
    TransactionAmountComponent,
    TransactionStatusPipe,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances'">
      <div class="d-flex flex-column p-3">
        <div class="d-flex align-items-center gap-2 mat-text-primary mb-2">
          <span class="text-uppercase text-medium-strong">
            {{ t('sec-transactions.details') }}
          </span>
          <div class="flex-grow-1 h-px divider"></div>
          <button mat-icon-button (click)="closePanel.emit()">
            <mat-icon>close</mat-icon>
          </button>
        </div>

        <div class="mb-3 d-flex align-items-center gap-2">
          <div>
            <transaction-amount [transaction]="transaction()" />
            <eamx-date-time
              class="text-small text-muted"
              [date]="transaction().issueDate"
            />
          </div>

          <div class="flex-grow-1"></div>

          @if (transaction().status === 'DRAFT') {
            <button mat-icon-button (click)="discard()">
              <mat-icon>delete</mat-icon>
            </button>
            <button mat-icon-button (click)="apply()">
              <mat-icon>check</mat-icon>
            </button>
          }
          <eamx-label
            [color]="transaction().status | transactionStatus: true"
            [label]="transaction().status | transactionStatus"
          />
        </div>

        <eamx-select
          bindLabel="name"
          [items]="accounts()"
          [ngModel]="selectedAccount()"
          [placeholder]="t('sec-transactions.account')"
        />

        <eamx-select
          bindValue="value"
          [items]="typeOptions"
          [ngModel]="transaction().type"
          [placeholder]="t('sec-transactions.type')"
        />

        <eamx-select
          bindLabel="name"
          class="mb-2"
          [items]="categories()"
          [ngModel]="transaction().category"
          [placeholder]="t('sec-transactions.category')"
        />

        <mat-form-field class="w-100">
          <mat-label>
            {{ t('sec-transactions.description') }}
          </mat-label>
          <input
            disabled="true"
            matInput
            type="text"
            [value]="transaction().description"
          />
        </mat-form-field>

        <mat-form-field class="w-100">
          <mat-label>
            {{ t('sec-transactions.amount') }}
          </mat-label>
          <input
            disabled="true"
            matInput
            step=".01"
            type="number"
            [value]="transaction().amount | number: '1.2-2'"
          />
        </mat-form-field>

        <mat-form-field class="w-100">
          <mat-label>{{ t('sec-transactions.issue-date') }}</mat-label>
          <input
            disabled="true"
            matInput
            [matDatepicker]="datepicker"
            [value]="transaction().issueDate"
          />
          <mat-datepicker #datepicker />
        </mat-form-field>

        <div class="d-flex align-items-center gap-2 mat-text-primary mb-2">
          <span class="text-uppercase text-medium-strong">
            {{ t('sec-transactions.items') }}
          </span>
          <div class="flex-grow-1 h-px divider"></div>
        </div>

        @for (item of transactionItems(); track item.id) {
          <eamx-select
            bindLabel="name"
            class="mb-2"
            [items]="categories()"
            [ngModel]="item.category"
            [placeholder]="t('sec-transactions.category')"
          />

          <mat-form-field class="w-100">
            <mat-label>{{ t('sec-transactions.description') }}</mat-label>
            <input
              disabled="true"
              matInput
              type="text"
              [value]="item.description || ''"
            />
          </mat-form-field>

          <mat-form-field class="w-100">
            <mat-label>{{ t('sec-transactions.amount') }}</mat-label>
            <input
              disabled="true"
              matInput
              step=".01"
              type="number"
              [value]="item.amount | number: '1.2-2'"
            />
          </mat-form-field>
        }

        <div class="d-flex align-items-center gap-2 mat-text-primary mb-2">
          <span class="text-uppercase text-medium-strong">
            {{ t('sec-transactions.attachments') }}
          </span>
          <div class="flex-grow-1 h-px divider"></div>
        </div>

        @if (!attachments.hasValue() || attachments.value().length === 0) {
          <eamx-empty-state
            [text]="t('sec-transactions.no-attachments-description')"
            [title]="t('sec-transactions.no-attachments')"
          >
            <ng-container slot="actions">
              <button mat-mini-fab (click)="attachReceipt()">
                <mat-icon>add</mat-icon>
              </button>
            </ng-container>
          </eamx-empty-state>
        }

        @if (attachments.hasValue() && attachments.value().length !== 0) {
          <div class="d-flex flex-wrap">
            @for (attachment of attachments.value(); track attachment.id) {
              <div
                aria-disabled="true"
                class="d-flex flex-column align-items-center mr-3 mb-3 cursor-pointer"
                (click)="download(attachment.id)"
                (keyup.enter)="download(attachment.id)"
              >
                <mat-icon>attach_file</mat-icon>
                <span class="text-small">{{ attachment.displayName }}</span>
              </div>
            }
          </div>
        }

        @if (image()) {
          <div class="d-flex justify-content-center">
            <img alt="Attachment" class="w-100" [src]="image()" />
          </div>
        }
      </div>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideDateFnsAdapter(), CategoriesStore],
})
export class TransactionDetailsComponent {
  private readonly sanitizer = inject(DomSanitizer);
  private readonly dialogService = inject(MatDialog);
  private readonly toastService = inject(ToastService);
  private readonly categoriesStore = inject(CategoriesStore);
  private readonly service = inject(AccountTransactionsApiService);

  readonly accounts = input.required<AccountDto[]>();
  readonly transaction = input.required<TransactionDto>();
  readonly transactionUpdate = input<(transaction: TransactionDto) => void>();

  readonly closePanel = output<void>();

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
        .read(
          new HttpParams({
            fromObject: {
              businessType: 'ACCOUNT_TRANSACTION',
              businessIdentifier: params.transaction.id,
            },
          }),
          {}
        )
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
      .open<AttachReceiptDialog, AttachReceiptDialogData, boolean>(
        AttachReceiptDialog,
        {
          data: {
            account: this.selectedAccount(),
            transaction: this.transaction(),
          },
        }
      )
      .afterClosed()
      .pipe(truthy())
      .subscribe(() => this.attachments.reload());
  }
}
