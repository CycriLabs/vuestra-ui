import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { Button } from '../button';
import { DIALOG_DATA, DialogImports, DialogRef } from '../dialog';

export interface ConfirmationDialogData {
  title: string;
  message: string;
  params?: Record<string, unknown>;
}

@Component({
  selector: 'eamx-confirmation-dialog',
  imports: [DialogImports, TranslocoDirective, Button],
  template: `
    <ng-container *transloco="let t">
      <h1 eamx-dialog-title>{{ t(title, params) }}</h1>

      <div eamx-dialog-content>
        <p>{{ t(message, params) }}</p>
      </div>

      <div eamx-dialog-actions>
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
export class ConfirmationDialog {
  private readonly dialogRef = inject(DialogRef);
  private readonly data = inject<ConfirmationDialogData>(DIALOG_DATA);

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
