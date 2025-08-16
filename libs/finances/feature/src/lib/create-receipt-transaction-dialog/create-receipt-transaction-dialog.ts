import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { CreateReceiptTransactionForm } from '../create-receipt-transaction-form';

@Component({
  imports: [MatDialogModule, CreateReceiptTransactionForm],
  selector: 'create-receipt-transaction-dialog',
  template: `
    <div mat-dialog-title>Create new transaction</div>
    <div mat-dialog-content>
      <create-receipt-transaction-form
        (create)="onCreate()"
        (discard)="onDiscard()"
      />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateReceiptTransactionDialog {
  private readonly dialogRef =
    inject<MatDialogRef<CreateReceiptTransactionDialog, boolean>>(MatDialogRef);

  onCreate() {
    this.dialogRef.close(true);
  }

  onDiscard() {
    this.dialogRef.close(false);
  }
}
