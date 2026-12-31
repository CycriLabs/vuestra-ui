import { Component, computed, inject, signal } from '@angular/core';
import { createPayload } from '@vuestra/backend/api';
import { Button } from '@vuestra/components/button';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@vuestra/components/dialog';
import { FileUpload } from '@vuestra/components/file-upload';
import { LoadingButtonDirective } from '@vuestra/components/loading-button';
import { ApiErrorBox } from '@vuestra/components/notification';
import { ApiError, QueryClient } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { TransactionDto } from '@vuestra/finances/api';
import {
  ACCOUNT_TRANSACTIONS_KEYS,
  AccountTransactionsApiService,
  BUDGETS_KEYS,
  REPORTS_KEYS,
  TRANSACTIONS_KEYS,
} from '@vuestra/finances/data-access';
import { injectReceiptErrors } from '../receipt-errors';
import { RECEIPT_FILE_TYPES } from '../receipt-file-types';

export interface AttachReceiptDialogData {
  transaction: TransactionDto;
}

/**
 * Attaches a receipt to a transaction. The lines of the receipt replace the
 * items of the transaction, so everything that depends on them is reloaded.
 */
@Component({
  selector: 'attach-receipt-dialog',
  imports: [
    ApiErrorBox,
    Button,
    DialogImports,
    FileUpload,
    LoadingButtonDirective,
    TranslocoDirective,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances'">
      <div icon="attach_file" vx-dialog-title>
        {{ t('sec-attach-receipt.title') }}
      </div>

      <div vx-dialog-content>
        <div class="flex flex-col gap-2">
          @if (error()) {
            <vx-api-error-box [apiError]="error()" />
          }

          <vx-file-upload
            [accept]="fileTypes"
            [disabled]="uploading()"
            [value]="files()"
            (valueChange)="onFiles($event)"
          />

          <p class="text-muted-foreground text-sm empty:hidden" role="status">
            @if (uploading()) {
              {{ t('sec-attach-receipt.uploading') }}
            }
          </p>
        </div>
      </div>

      <div align="end" vx-dialog-actions>
        <button type="button" variant="outline" vx-button (click)="onCancel()">
          {{ t('dialog.cancel') }}
        </button>
        <button
          type="button"
          vx-button
          [disabled]="!file() || uploading()"
          [loading]="uploading()"
          (click)="onAttach()"
        >
          {{ t('sec-attach-receipt.attach') }}
        </button>
      </div>
    </ng-container>
  `,
})
export class AttachReceiptDialog {
  private readonly service = inject(AccountTransactionsApiService);
  private readonly queryClient = inject(QueryClient);
  private readonly dialogRef = inject<DialogRef<boolean>>(DialogRef);
  private readonly data = inject<AttachReceiptDialogData>(DIALOG_DATA);
  private readonly receiptErrors = injectReceiptErrors();

  protected readonly fileTypes = RECEIPT_FILE_TYPES;
  protected readonly files = signal<File[]>([]);
  protected readonly file = computed(() => this.files().at(0));
  protected readonly uploading = signal(false);
  protected readonly error = signal<ApiError | null>(null);

  onFiles(files: File[]) {
    this.files.set(files);
    // it was about the file before
    this.error.set(null);
  }

  onAttach() {
    const receipt = this.file();
    if (!receipt || this.uploading()) {
      return;
    }

    const { id: transactionId, accountId } = this.data.transaction;
    const data = new FormData();
    data.append('receipt', receipt, receipt.name);
    data.append('payload', JSON.stringify(createPayload({ transactionId })));

    this.uploading.set(true);
    this.error.set(null);
    // goes on when the dialog is cancelled: the backend may already have
    // attached the receipt, so the transaction has to be reloaded anyway
    this.service
      .attachReceipt(accountId, data)
      .pipe(this.receiptErrors.upload())
      .subscribe({
        next: () => {
          this.reload();
          this.dialogRef.close(true);
        },
        error: (error: ApiError) => {
          this.error.set(error);
          this.uploading.set(false);
          // somebody else may have attached a receipt in the meantime
          this.queryClient.invalidateQueries({
            queryKey: ACCOUNT_TRANSACTIONS_KEYS.receipts(
              accountId,
              transactionId
            ),
          });
        },
      });
  }

  onCancel() {
    this.dialogRef.close(false);
  }

  private reload() {
    for (const queryKey of [
      ACCOUNT_TRANSACTIONS_KEYS.all(),
      TRANSACTIONS_KEYS.all(),
      REPORTS_KEYS.all(),
      BUDGETS_KEYS.all(),
    ]) {
      this.queryClient.invalidateQueries({ queryKey });
    }
  }
}
