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
import { MatIconButton, MatMiniFabButton } from '@angular/material/button';
import { provideNativeDateAdapter } from '@angular/material/core';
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
  AttachReceiptDialogComponent,
  AttachReceiptDialogData,
} from '../attach-receipt-dialog/attach-receipt-dialog.component';
import { CategoriesStore } from '../categories.store';

@Component({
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
  selector: 'transaction-details',
  templateUrl: './transaction-details.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideNativeDateAdapter(), CategoriesStore],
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
      .open<AttachReceiptDialogComponent, AttachReceiptDialogData, boolean>(
        AttachReceiptDialogComponent,
        {
          width: '500px',
          disableClose: true,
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
