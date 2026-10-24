import { Component, inject, signal } from '@angular/core';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { Button } from '@eam-js/components/button';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@eam-js/components/dialog';
import { FormFieldImports } from '@eam-js/components/form-field';
import { Icon } from '@eam-js/components/icon';
import { LoadingButtonDirective } from '@eam-js/components/loading-button';
import { NotificationBox } from '@eam-js/components/notification';
import { Select } from '@eam-js/components/select';
import { ApiError } from '@eam-js/core/http';
import { TranslocoDirective, TranslocoService } from '@eam-js/core/i18n';
import { CompleteSprintDto, SprintDto } from '@eam-js/projects/api';
import { formatEstimation } from '@eam-js/projects/ui';
import { IssueSummary, toCompleteSprint } from './sprint-dialogs-model';

export interface CompleteSprintDialogData {
  sprint: SprintDto;
  /** Issues in a done workflow state; they stay in the sprint. */
  done: IssueSummary;
  /** The other issues; they are moved into the backlog or a planned sprint. */
  unfinished: IssueSummary;
  /** Planned sprints the unfinished issues can be moved into. */
  plannedSprints: readonly SprintDto[];
  /** Completes the sprint; the dialog shows the error if it fails. */
  complete: (complete: CompleteSprintDto) => Promise<unknown>;
}

/**
 * Completes the active sprint: shows its done and unfinished issues and lets
 * the user choose whether the unfinished issues go to the backlog or into a
 * planned sprint. Closes with the completion request, or with `null` if
 * cancelled. Stays open and shows the error if completing fails.
 */
@Component({
  selector: 'complete-sprint-dialog',
  imports: [
    FormField,
    FormRoot,
    Button,
    DialogImports,
    FormFieldImports,
    Icon,
    LoadingButtonDirective,
    NotificationBox,
    Select,
    TranslocoDirective,
  ],
  template: `
    <form
      *transloco="let t; prefix: 'projects.completeSprintDialog'"
      vxDialogForm
      [formRoot]="form"
    >
      <div icon="flag" vx-dialog-title>
        {{ t('title', { sprint: data.sprint.name }) }}
      </div>

      <div class="flex flex-col gap-4" vx-dialog-content>
        @if (error()) {
          <vx-notification-box type="error">{{ error() }}</vx-notification-box>
        }

        <dl class="grid grid-cols-2 gap-4">
          <div class="bg-muted flex flex-col gap-1 rounded-lg p-3">
            <dt class="vx-text-muted-xs">{{ t('done') }}</dt>
            <dd class="vx-text-sm font-medium" data-testid="done">
              {{ t('issues', summary(data.done)) }}
            </dd>
          </div>
          <div class="bg-muted flex flex-col gap-1 rounded-lg p-3">
            <dt class="vx-text-muted-xs">{{ t('unfinished') }}</dt>
            <dd class="vx-text-sm font-medium" data-testid="unfinished">
              {{ t('issues', summary(data.unfinished)) }}
            </dd>
          </div>
        </dl>

        @if (data.unfinished.issues > 0) {
          <vx-form-field>
            <label for="complete-sprint-target" vxLabel>
              {{ t('moveTo') }}
            </label>
            <vx-select
              bindLabel="label"
              bindValue="value"
              id="complete-sprint-target"
              [clearable]="false"
              [formField]="form.targetSprintId"
              [items]="targets"
            />
          </vx-form-field>
        } @else {
          <p class="vx-text-sm">{{ t('allDone') }}</p>
        }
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
          <vx-icon>flag</vx-icon>
          {{ t('complete') }}
        </button>
      </div>
    </form>
  `,
})
export class CompleteSprintDialog {
  private readonly transloco = inject(TranslocoService);
  protected readonly dialogRef =
    inject<DialogRef<CompleteSprintDto | null>>(DialogRef);
  protected readonly data = inject<CompleteSprintDialogData>(DIALOG_DATA);

  protected readonly error = signal('');

  /** The backlog has the empty ID. */
  protected readonly targets = [
    {
      value: '',
      label: this.transloco.translate('projects.completeSprintDialog.backlog'),
    },
    ...this.data.plannedSprints.map(sprint => ({
      value: sprint.id,
      label: sprint.name,
    })),
  ];

  protected readonly model = signal({ targetSprintId: '' });

  protected readonly form = form(this.model, {
    submission: {
      action: async f => {
        const complete = toCompleteSprint(f().value());
        this.error.set('');
        try {
          await this.data.complete(complete);
          this.dialogRef.close(complete);
        } catch (err: unknown) {
          this.error.set((err as ApiError).message);
        }
      },
    },
  });

  protected summary(summary: IssueSummary) {
    return {
      count: summary.issues,
      estimation: formatEstimation(summary.estimation),
    };
  }
}
