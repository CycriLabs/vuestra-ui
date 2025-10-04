import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';

export interface ConfirmationDialogData {
  title: string;
  message: string;
}

@Component({
  selector: 'eamx-confirmation-dialog',
  imports: [MatButtonModule, MatDialogModule],
  template: `
    <h1 mat-dialog-title>{{ title }}</h1>

    <div mat-dialog-content>
      <p>{{ message }}</p>
    </div>

    <div mat-dialog-actions>
      <button mat-stroked-button tabindex="-1" (click)="cancel()">
        Cancel
      </button>
      <button mat-raised-button (click)="confirm()">Confirm</button>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConfirmationDialogComponent {
  private readonly dialogRef = inject(MatDialogRef);
  private readonly data = inject<ConfirmationDialogData>(MAT_DIALOG_DATA);

  cancel() {
    this.dialogRef.close(false);
  }

  confirm() {
    this.dialogRef.close(true);
  }

  get title() {
    return this.data.title;
  }

  get message() {
    return this.data.message;
  }
}
