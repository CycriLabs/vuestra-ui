import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Button } from '@eam-js/components/button';
import { ConfirmationService } from '@eam-js/components/confirmation-dialog';
import { truthy } from '@eam-js/utilities/rxjs';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [FormsModule, DemoComponents, Button],
  template: `
    <demo-container>
      <demo-title>Confirmation Dialog</demo-title>
      <demo-description>
        The <code>eamx-confirmation-dialog</code> allows you to display modal
        dialogs to the user for confirmation purposes.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <button eamxButton (click)="onConfirm()">
          Open Confirmation Dialog
        </button>
        <p>
          Click the button above to open a confirmation dialog. The dialog will
          prompt you to confirm or cancel the action.
        </p>
      </demo-section>
    </demo-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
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
}
