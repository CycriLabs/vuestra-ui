import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { TransactionDto } from '@eam-js/finances/api';
import { CreateReceiptTransactionFormComponent } from '../create-receipt-transaction-form/create-receipt-transaction-form.component';

@Component({
  imports: [MatDialogModule, CreateReceiptTransactionFormComponent],
  selector: 'create-receipt-transaction-dialog',
  templateUrl: './create-receipt-transaction-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateReceiptTransactionDialogComponent {
  #dialogRef = inject(MatDialogRef<CreateReceiptTransactionDialogComponent>);

  onCreate(transaction: TransactionDto) {
    this.#dialogRef.close(transaction);
  }

  onDiscard() {
    this.#dialogRef.close();
  }
}
