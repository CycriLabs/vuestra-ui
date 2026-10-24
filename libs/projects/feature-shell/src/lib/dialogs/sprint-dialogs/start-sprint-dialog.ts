import { Component, inject, signal } from '@angular/core';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { Button } from '@eam-js/components/button';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@eam-js/components/dialog';
import {
  focusFirstInvalidField,
  FormFieldImports,
} from '@eam-js/components/form-field';
import { Icon } from '@eam-js/components/icon';
import { Input } from '@eam-js/components/input';
import { LoadingButtonDirective } from '@eam-js/components/loading-button';
import { NotificationBox } from '@eam-js/components/notification';
import { Textarea } from '@eam-js/components/textarea';
import { ApiError } from '@eam-js/core/http';
import { TranslocoDirective, TranslocoService } from '@eam-js/core/i18n';
import { SprintDto, StartSprintDto } from '@eam-js/projects/api';
import { formatEstimation } from '@eam-js/projects/ui';
import {
  IssueSummary,
  startSprintSchema,
  toStartSprint,
  toStartSprintModel,
} from './sprint-dialogs-model';

export interface StartSprintDialogData {
  sprint: SprintDto;
  /** Issues planned in the sprint. */
  issues: IssueSummary;
  /** Starts the sprint; the dialog shows the error if it fails. */
  start: (start: StartSprintDto) => Promise<unknown>;
  /** Today, to propose the dates of a sprint without planned dates. */
  today?: Date;
}

/**
 * Starts a planned sprint: confirms its dates and goal, proposing the planned
 * dates or two weeks from today. Closes with the start request, or with `null`
 * if cancelled. Stays open and shows the error if starting fails.
 */
@Component({
  selector: 'start-sprint-dialog',
  imports: [
    FormField,
    FormRoot,
    Button,
    DialogImports,
    FormFieldImports,
    Icon,
    Input,
    LoadingButtonDirective,
    NotificationBox,
    Textarea,
    TranslocoDirective,
  ],
  template: `
    <form
      *transloco="let t; prefix: 'projects.startSprintDialog'"
      vxDialogForm
      [formRoot]="form"
    >
      <div icon="play_arrow" vx-dialog-title>
        {{ t('title', { sprint: data.sprint.name }) }}
      </div>

      <div class="flex flex-col gap-4" vx-dialog-content>
        @if (error()) {
          <vx-notification-box type="error">{{ error() }}</vx-notification-box>
        }

        <p class="vx-text-sm">
          {{
            t('issues', {
              count: data.issues.issues,
              estimation: estimation,
            })
          }}
        </p>

        <div class="grid grid-cols-2 gap-4">
          <vx-form-field>
            <label for="start-sprint-start" vxLabel>{{ t('startDate') }}</label>
            <input
              id="start-sprint-start"
              type="date"
              vxInput
              [formField]="form.startDate"
            />
          </vx-form-field>
          <vx-form-field>
            <label for="start-sprint-end" vxLabel>{{ t('endDate') }}</label>
            <input
              id="start-sprint-end"
              type="date"
              vxInput
              [formField]="form.endDate"
            />
          </vx-form-field>
        </div>

        <vx-form-field>
          <label for="start-sprint-goal" vxLabel>{{ t('goal') }}</label>
          <textarea
            id="start-sprint-goal"
            rows="2"
            vxTextarea
            [formField]="form.goal"
          ></textarea>
        </vx-form-field>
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
          <vx-icon>play_arrow</vx-icon>
          {{ t('start') }}
        </button>
      </div>
    </form>
  `,
})
export class StartSprintDialog {
  private readonly transloco = inject(TranslocoService);
  protected readonly dialogRef =
    inject<DialogRef<StartSprintDto | null>>(DialogRef);
  protected readonly data = inject<StartSprintDialogData>(DIALOG_DATA);

  protected readonly error = signal('');
  protected readonly estimation = formatEstimation(this.data.issues.estimation);

  protected readonly model = signal(
    toStartSprintModel(this.data.sprint, this.data.today ?? new Date())
  );

  protected readonly form = form(
    this.model,
    startSprintSchema({
      endBeforeStart: () =>
        this.transloco.translate('projects.sprintDialog.endBeforeStart'),
    }),
    {
      submission: {
        action: async f => {
          const start = toStartSprint(f().value());
          this.error.set('');
          try {
            await this.data.start(start);
            this.dialogRef.close(start);
          } catch (err: unknown) {
            this.error.set((err as ApiError).message);
          }
        },
        onInvalid: focusFirstInvalidField,
      },
    }
  );
}
