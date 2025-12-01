import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { Button } from '@eam-js/components/button';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@eam-js/components/dialog';
import { FileUpload } from '@eam-js/components/file-upload';
import { createPayload } from '@eam-js/core/processes';
import { AccountDto, TransactionDto } from '@eam-js/finances/api';
import { AccountTransactionsApiService } from '@eam-js/finances/data-access';

export interface AttachReceiptDialogData {
  account?: AccountDto;
  transaction?: TransactionDto;
}

@Component({
  selector: 'attach-receipt-dialog',
  imports: [MatDialogModule, Button, FileUpload],
  template: `
    <div mat-dialog-title>Attach a receipt</div>

    <div mat-dialog-content>
      <div class="py-2"></div>

      <eamx-file-upload accept="image/*" (filesChanged)="onFileInput($event)" />

      <div class="form--button-container">
        <button
          eamx-button
          type="button"
          variant="outline"
          (click)="onCancel()"
        >
          Cancel
        </button>
        <button eamx-button type="submit" (click)="onAttach()">Attach</button>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AttachReceiptDialog {
  private readonly service = inject(AccountTransactionsApiService);
  private readonly dialogRef =
    inject<MatDialogRef<AttachReceiptDialog, boolean>>(MatDialogRef);
  private readonly data = inject<AttachReceiptDialogData>(MAT_DIALOG_DATA);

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
