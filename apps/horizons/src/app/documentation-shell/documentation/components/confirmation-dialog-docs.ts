import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Button } from '@vuestra/components/button';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { truthy } from '@vuestra/utilities/rxjs';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [FormsModule, DemoComponents, Button],
  template: `
    <demo-container>
      <demo-title>Confirmation Dialog</demo-title>
      <demo-description>
        The <code>vx-confirmation-dialog</code> allows you to display modal
        dialogs to the user for confirmation purposes.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <button vxButton (click)="onConfirm()">Open Confirmation Dialog</button>
        <p>
          Click the button above to open a confirmation dialog. The dialog will
          prompt you to confirm or cancel the action.
        </p>
      </demo-section>

      <demo-section id="discard-changes" title="Discard Changes">
        <button vxButton (click)="onDiscard()">Open Question</button>
        <p>
          The labels of both buttons can be set. With <code>dismissible</code>,
          Escape and a click outside of the dialog cancel as well.
        </p>
      </demo-section>
    </demo-container>
  `,
})
export class ConfirmationDialogDocs {
  private readonly confirmationSvc = inject(ConfirmationService);

  onConfirm() {
    this.confirmationSvc
      .open({
        title: 'Close Confirmation',
        message: `Do you want to close without saving?`,
      })
      .pipe(truthy())
      .subscribe(() => {
        alert('Confirmed!');
      });
  }

  onDiscard() {
    this.confirmationSvc
      .open({
        title: 'Discard changes?',
        message: 'The text has changes that are not saved.',
        confirmLabel: 'Discard',
        cancelLabel: 'Keep editing',
        dismissible: true,
      })
      .subscribe();
  }
}
