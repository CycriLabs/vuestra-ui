import { Component, inject, signal } from '@angular/core';
import { form, FormField, FormRoot } from '@angular/forms/signals';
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
import { LoadingButtonDirective } from '@vuestra/components/loading-button';
import { ApiErrorBox } from '@vuestra/components/notification';
import { Textarea } from '@vuestra/components/textarea';
import { ApiError } from '@vuestra/core/http';
import { TranslocoDirective, TranslocoService } from '@vuestra/core/i18n';
import { SprintDto } from '@vuestra/projects/api';
import {
  SprintModel,
  sprintSchema,
  toSprintModel,
} from './sprint-dialogs-model';

export interface SprintDialogData {
  /** Sprint to edit; without one, a new sprint is created. */
  sprint?: SprintDto | null;
  /** Saves the sprint; the dialog shows the error if it fails. */
  save: (sprint: SprintModel) => Promise<unknown>;
}

/**
 * Creates or edits the name, goal and dates of a sprint. Saves them with the
 * given `save` and closes with them, or with `null` if cancelled. Stays open
 * and shows the error if saving fails.
 */
@Component({
  selector: 'sprint-dialog',
  imports: [
    FormField,
    FormRoot,
    Button,
    DialogImports,
    FormFieldImports,
    Icon,
    Input,
    LoadingButtonDirective,
    ApiErrorBox,
    Textarea,
    TranslocoDirective,
  ],
  template: `
    <form
      *transloco="let t; prefix: 'projects.sprintDialog'"
      vxDialogForm
      [formRoot]="form"
    >
      <div icon="event_repeat" vx-dialog-title>
        {{ t(data.sprint ? 'editTitle' : 'createTitle') }}
      </div>

      <div class="flex flex-col gap-4" vx-dialog-content>
        @if (error()) {
          <vx-api-error-box [apiError]="error()" />
        }

        <vx-form-field>
          <label for="sprint-name" vxLabel>{{ t('name') }}</label>
          <input id="sprint-name" type="text" vxInput [formField]="form.name" />
        </vx-form-field>

        <vx-form-field>
          <label for="sprint-goal" vxLabel>{{ t('goal') }}</label>
          <textarea
            id="sprint-goal"
            rows="2"
            vxTextarea
            [formField]="form.goal"
          ></textarea>
        </vx-form-field>

        <div class="grid grid-cols-2 gap-4">
          <vx-form-field>
            <label for="sprint-start" vxLabel>{{ t('startDate') }}</label>
            <input
              id="sprint-start"
              type="date"
              vxInput
              [formField]="form.startDate"
            />
          </vx-form-field>
          <vx-form-field>
            <label for="sprint-end" vxLabel>{{ t('endDate') }}</label>
            <input
              id="sprint-end"
              type="date"
              vxInput
              [formField]="form.endDate"
            />
          </vx-form-field>
        </div>
        <span class="text-muted-foreground text-xs">{{ t('datesHint') }}</span>
      </div>

      <div align="end" vx-dialog-actions>
        <button
          type="button"
          variant="outline"
          vx-button
          [disabled]="form().submitting()"
          (click)="dialogRef.close(null)"
        >
          {{ t('cancel') }}
        </button>
        <button
          type="submit"
          vx-button
          [disabled]="form().submitting()"
          [loading]="form().submitting()"
        >
          <vx-icon>{{ data.sprint ? 'save' : 'add' }}</vx-icon>
          {{ t(data.sprint ? 'save' : 'create') }}
        </button>
      </div>
    </form>
  `,
})
export class SprintDialog {
  private readonly transloco = inject(TranslocoService);
  protected readonly dialogRef =
    inject<DialogRef<SprintModel | null>>(DialogRef);
  protected readonly data = inject<SprintDialogData>(DIALOG_DATA);

  protected readonly error = signal<ApiError | null>(null);

  protected readonly model = signal(toSprintModel(this.data.sprint));

  protected readonly form = form(
    this.model,
    sprintSchema({
      endBeforeStart: () =>
        this.transloco.translate('projects.sprintDialog.endBeforeStart'),
    }),
    {
      submission: {
        action: async f => {
          const sprint = f().value();
          this.error.set(null);
          try {
            await this.data.save(sprint);
            this.dialogRef.close(sprint);
          } catch (err: unknown) {
            this.error.set(err as ApiError);
          }
        },
        onInvalid: focusFirstInvalidField,
      },
    }
  );
}
