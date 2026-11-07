import { Component, inject, signal } from '@angular/core';
import {
  form,
  FormField,
  FormRoot,
  maxLength,
  required,
} from '@angular/forms/signals';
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
import { Textarea } from '@vuestra/components/textarea';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { SaveTeamDto, TeamDto } from '@vuestra/persons/api';

export interface TeamDialogData {
  /** The team to edit; creates a new one if not given. */
  team?: TeamDto;
}

/** Maximum lengths of the backend. */
const NAME_MAX_LENGTH = 100;
const DESCRIPTION_MAX_LENGTH = 255;

/**
 * Creates a team or renames one: its name, unique in the organization, and an
 * optional description. Closes with the values to save, or `null` on cancel;
 * saving is up to the caller.
 */
@Component({
  selector: 'team-dialog',
  imports: [
    FormField,
    FormRoot,
    Button,
    DialogImports,
    FormFieldImports,
    Icon,
    Input,
    Textarea,
    TranslocoDirective,
  ],
  template: `
    <form *transloco="let t; prefix: 'persons.teamDialog'" [formRoot]="form">
      <div icon="groups" vx-dialog-title>
        {{ t(isEdit ? 'editTitle' : 'createTitle') }}
      </div>

      <div vx-dialog-content>
        <div class="flex flex-col gap-3">
          <vx-form-field>
            <label for="team-name" vxLabel>{{ t('name') }}</label>
            <input id="team-name" type="text" vxInput [formField]="form.name" />
            <vx-hint>{{ t('nameHint') }}</vx-hint>
          </vx-form-field>

          <vx-form-field>
            <label for="team-description" vxLabel>
              {{ t('description') }}
            </label>
            <textarea
              id="team-description"
              rows="2"
              vxTextarea
              [formField]="form.description"
            ></textarea>
          </vx-form-field>
        </div>
      </div>

      <div align="end" vx-dialog-actions>
        <button
          type="button"
          variant="outline"
          vx-button
          (click)="dialogRef.close(null)"
        >
          {{ t('cancel') }}
        </button>
        <button type="submit" vx-button>
          <vx-icon>{{ isEdit ? 'save' : 'add' }}</vx-icon>
          {{ t(isEdit ? 'save' : 'create') }}
        </button>
      </div>
    </form>
  `,
})
export class TeamDialog {
  protected readonly dialogRef =
    inject<DialogRef<SaveTeamDto | null>>(DialogRef);
  private readonly data = inject<TeamDialogData | null>(DIALOG_DATA, {
    optional: true,
  });

  protected readonly isEdit = !!this.data?.team;

  protected readonly model = signal({
    name: this.data?.team?.name ?? '',
    description: this.data?.team?.description ?? '',
  });

  protected readonly form = form(
    this.model,
    schemaPath => {
      required(schemaPath.name);
      maxLength(schemaPath.name, NAME_MAX_LENGTH);
      maxLength(schemaPath.description, DESCRIPTION_MAX_LENGTH);
    },
    {
      submission: {
        action: async f => {
          const { name, description } = f().value();
          this.dialogRef.close({
            name: name.trim(),
            description: description.trim() || null,
          });
          return undefined;
        },
        onInvalid: focusFirstInvalidField,
      },
    }
  );
}
