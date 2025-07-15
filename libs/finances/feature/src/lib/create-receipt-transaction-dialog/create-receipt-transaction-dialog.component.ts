import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { CreateReceiptTransactionFormComponent } from '../create-receipt-transaction-form/create-receipt-transaction-form.component';

@Component({
  imports: [MatDialogModule, CreateReceiptTransactionFormComponent],
  selector: 'create-receipt-transaction-dialog',
  templateUrl: './create-receipt-transaction-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateReceiptTransactionDialogComponent {
  private readonly dialogRef =
    inject<MatDialogRef<CreateReceiptTransactionDialogComponent, boolean>>(
      MatDialogRef
    );

  onCreate() {
    this.dialogRef.close(true);
  }

  onDiscard() {
    this.dialogRef.close(false);
  }
}
