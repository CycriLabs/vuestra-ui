import { Component, inject, signal } from '@angular/core';
import { form, FormField, FormRoot, required } from '@angular/forms/signals';
import { Button } from '@vuestra/components/button';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@vuestra/components/dialog';
import {
  focusFirstInvalidField,
  FormFieldImports,
} from '@vuestra/components/form-field';
import { Icon } from '@vuestra/components/icon';
import { Input } from '@vuestra/components/input';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { IssueDto, UpdateIssueDto } from '@vuestra/projects/api';

export interface EditIssueDialogData {
  issue: Pick<IssueDto, 'title'>;
}

/**
 * Edits the title of an issue; the other fields are edited in place on the
 * issue page. Closes with the changes, the caller saves them.
 */
@Component({
  selector: 'edit-issue-dialog',
  imports: [
    FormField,
    FormRoot,
    TranslocoDirective,
    Button,
    DialogImports,
    FormFieldImports,
    Icon,
    Input,
  ],
  template: `
    <form
      *transloco="let t; prefix: 'projects.editIssueDialog'"
      vxDialogForm
      [formRoot]="form"
    >
      <div icon="edit" vx-dialog-title>{{ t('dialogTitle') }}</div>

      <div class="flex flex-col gap-2" vx-dialog-content>
        <vx-form-field>
          <label for="title" vxLabel>{{ t('title') }}</label>
          <input id="title" type="text" vxInput [formField]="form.title" />
        </vx-form-field>
      </div>

      <div align="end" vx-dialog-actions>
        <button
          type="button"
          variant="outline"
          vx-button
          (click)="dialogRef.close()"
        >
          {{ t('cancel') }}
        </button>
        <button type="submit" vx-button>
          <vx-icon>save</vx-icon>
          {{ t('save') }}
        </button>
      </div>
    </form>
  `,
})
export class EditIssueDialog {
  protected readonly dialogRef = inject<DialogRef<UpdateIssueDto>>(DialogRef);
  private readonly data = inject<EditIssueDialogData>(DIALOG_DATA);

  protected readonly model = signal({ title: this.data.issue.title });

  protected readonly form = form(
    this.model,
    schemaPath => required(schemaPath.title),
    {
      submission: {
        action: async f => {
          this.dialogRef.close({ title: f().value().title.trim() });
        },
        onInvalid: focusFirstInvalidField,
      },
    }
  );
}
