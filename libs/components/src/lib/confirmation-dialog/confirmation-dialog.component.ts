import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@eam-js/components/dialog';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { Button } from '../button';

export interface ConfirmationDialogData {
  title: string;
  message: string;
  params?: Record<string, unknown>;
}

@Component({
  selector: 'eamx-confirmation-dialog',
  imports: [MatDialogModule, TranslocoDirective, Button],
  template: `
    <ng-container *transloco="let t">
      <h1 mat-dialog-title>{{ t(title, params) }}</h1>

      <div mat-dialog-content>
        <p>{{ t(message, params) }}</p>
      </div>

      <div mat-dialog-actions>
        <button eamx-button tabindex="-1" variant="outline" (click)="cancel()">
          {{ t('confirmationService.cancel') }}
        </button>
        <button eamx-button (click)="confirm()">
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
