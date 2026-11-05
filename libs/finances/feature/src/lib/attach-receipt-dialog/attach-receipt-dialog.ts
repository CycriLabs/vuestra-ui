import { Component, inject, signal } from '@angular/core';
import { createPayload } from '@vuestra/backend/api';
import { Button } from '@vuestra/components/button';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@vuestra/components/dialog';
import { FileUpload } from '@vuestra/components/file-upload';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { AccountDto, TransactionDto } from '@vuestra/finances/api';
import { AccountTransactionsApiService } from '@vuestra/finances/data-access';

export interface AttachReceiptDialogData {
  account?: AccountDto;
  transaction?: TransactionDto;
}

@Component({
  selector: 'attach-receipt-dialog',
  imports: [Button, DialogImports, FileUpload, TranslocoDirective],
  template: `
    <ng-container *transloco="let t; prefix: 'finances'">
      <div icon="attach_file" vx-dialog-title>
        {{ t('sec-attach-receipt.title') }}
      </div>

      <div vx-dialog-content>
        <vx-file-upload accept="image/*" (valueChange)="onFileInput($event)" />
      </div>

      <div align="end" vx-dialog-actions>
        <button type="button" variant="outline" vx-button (click)="onCancel()">
          {{ t('dialog.cancel') }}
        </button>
        <button type="submit" vx-button (click)="onAttach()">
          {{ t('sec-attach-receipt.attach') }}
        </button>
      </div>
    </ng-container>
  `,
})
export class AttachReceiptDialog {
  private readonly service = inject(AccountTransactionsApiService);
  private readonly dialogRef = inject<DialogRef<boolean>>(DialogRef);
  private readonly data = inject<AttachReceiptDialogData>(DIALOG_DATA);

  private readonly file = signal<File | null>(null);

  onFileInput(fileList: File[]) {
    if (fileList?.length === 1 && fileList[0]) {
      this.file.set(fileList[0]);
    }
  }

  onAttach() {
    const receipt = this.file();
    if (!receipt || !this.data.account || !this.data.transaction) {
      return;
    }

    const data = new FormData();
    data.append('receipt', receipt, 'receipt.jpg');
    data.append(
      'payload',
      JSON.stringify(
        createPayload({
          transactionId: this.data.transaction.id,
        })
      )
    );

    this.service
      .attachReceipt(this.data.account.id, data)
      .subscribe(() => this.dialogRef.close(true));
  }

  onCancel() {
    this.dialogRef.close(false);
  }
}
