import { Component, inject } from '@angular/core';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { Button } from '../button';
import { DIALOG_DATA, DialogImports, DialogRef } from '../dialog';

export interface ConfirmationDialogData {
  title: string;
  message: string;
  params?: Record<string, unknown>;
  /** Label of the button that confirms, by default "Confirm". */
  confirmLabel?: string;
  /** Label of the button that cancels, by default "Cancel". */
  cancelLabel?: string;
  /** Lets Escape and a click outside of the dialog cancel as well. */
  dismissible?: boolean;
}

@Component({
  selector: 'vx-confirmation-dialog',
  imports: [DialogImports, TranslocoDirective, Button],
  template: `
    <ng-container *transloco="let t">
      <h1 icon="help" vx-dialog-title>{{ t(title, params) }}</h1>

      <div vx-dialog-content>
        <p>{{ t(message, params) }}</p>
      </div>

      <div align="end" vx-dialog-actions>
        <!-- first, so that Enter does not confirm by accident -->
        <button variant="outline" vx-button (click)="cancel()">
          {{ t(cancelLabel) }}
        </button>
        <button vx-button (click)="confirm()">
          {{ t(confirmLabel) }}
        </button>
      </div>
    </ng-container>
  `,
})
export class ConfirmationDialog {
  private readonly dialogRef = inject(DialogRef);
  private readonly data = inject<ConfirmationDialogData>(DIALOG_DATA);

  protected readonly confirmLabel =
    this.data.confirmLabel ?? 'confirmationService.confirm';
  protected readonly cancelLabel =
    this.data.cancelLabel ?? 'confirmationService.cancel';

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
