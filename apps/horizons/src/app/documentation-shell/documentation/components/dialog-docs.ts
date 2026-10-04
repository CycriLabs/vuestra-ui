import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Button } from '@eam-js/components/button';
import {
  Dialog,
  DIALOG_DATA,
  DialogContainer,
  DialogImports,
  DialogRef,
} from '@eam-js/components/dialog';
import { Input } from '@eam-js/components/input';
import { Logger } from '@eam-js/core/logging';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  selector: 'cdk-dialog-overview-example-dialog',
  imports: [FormsModule, Button, DialogImports, Input],
  template: `
    <h1 eamx-dialog-title icon="pets">Hi {{ data.name }}</h1>

    <div eamx-dialog-content>
      <label for="favorite-animal">What's your favorite animal?</label>
      <input
        eamxInput
        id="favorite-animal"
        placeholder="Enter your name"
        [(ngModel)]="data.animal"
      />
    </div>

    <div align="end" eamx-dialog-actions>
      <button eamxButton variant="outline" (click)="dialogRef.close()">
        Cancel
      </button>
      <button eamxButton (click)="dialogRef.close(data.animal)">OK</button>
    </div>
  `,
})
export class CdkDialogOverviewExampleDialog {
  protected readonly dialogRef = inject<DialogRef<string>>(DialogRef<string>);
  protected readonly data = inject(DIALOG_DATA);
}

@Component({
  imports: [FormsModule, Button, Input, DemoComponents],
  template: `
    <demo-container>
      <demo-title>Dialog Component</demo-title>
      <demo-description>
        The <code>eamx-dialog</code> component allows you to display modal
        dialogs to the user. Dialogs consist of a title (with an optional
        <code>icon</code>), a scrollable content and an actions section; title
        and actions stay visible while the content scrolls.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <ol>
          <li>
            <label for="dialog-user-name">What's your name?</label>
            <input eamxInput id="dialog-user-name" [(ngModel)]="name" />
          </li>
          <li>
            <button eamxButton (click)="openDialog()">Pick one</button>
          </li>
          @if (animal) {
            <li>
              You chose: <em>{{ animal }}</em>
            </li>
          }
        </ol>
      </demo-section>
    </demo-container>
  `,
})
export class DialogDocs {
  private readonly dialog = inject(Dialog);
  private readonly logger = inject(Logger);

  animal: string | undefined;
  name!: string;

  openDialog(): void {
    const dialogRef = this.dialog.open<string>(CdkDialogOverviewExampleDialog, {
      width: '400px',
      data: { name: this.name, animal: this.animal },
      container: DialogContainer,
    });

    dialogRef.closed.subscribe(result => {
      this.logger.info('The dialog was closed');
      this.animal = result;
    });
  }
}
