import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { TranslocoDirective } from '@eam-js/core/i18n';

export interface ConfirmationDialogData {
  title: string;
  message: string;
  params?: Record<string, unknown>;
}

@Component({
  selector: 'eamx-confirmation-dialog',
  imports: [MatButton, MatDialogModule, TranslocoDirective],
  template: `
    <ng-container *transloco="let t">
      <h1 mat-dialog-title>{{ t(title, params) }}</h1>

      <div mat-dialog-content>
        <p>{{ t(message, params) }}</p>
      </div>

      <div mat-dialog-actions>
        <button mat-stroked-button tabindex="-1" (click)="cancel()">
          {{ t('confirmationService.cancel') }}
        </button>
        <button mat-raised-button (click)="confirm()">
          {{ t('confirmationService.confirm') }}
        </button>
      </div>
    </ng-container>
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

  get params() {
    return this.data.params;
  }

  get title() {
    return this.data.title;
  }

  get message() {
    return this.data.message;
  }
}
