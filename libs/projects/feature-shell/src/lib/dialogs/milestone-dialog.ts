import { Component, computed, inject, signal } from '@angular/core';
import {
  disabled,
  form,
  FormField,
  FormRoot,
  required,
} from '@angular/forms/signals';
import { Button } from '@vuestra/components/button';
import { DatePicker } from '@vuestra/components/date-picker';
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
import { Select } from '@vuestra/components/select';
import { VpTextEditor } from '@vuestra/pro/text-editor';
import { injectMutation } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { MilestoneDto, ProjectDto } from '@vuestra/projects/api';
import { ProjectsRepository } from '@vuestra/projects/data-access';
import { format, parseISO } from 'date-fns';

export interface MilestoneDialogData {
  project: ProjectDto;
  /** Milestone to edit; without one, a new milestone is created. */
  milestone?: MilestoneDto | null;
}

/** The format of the backend's `LocalDate` milestone dates. */
const DATE_FORMAT = 'yyyy-MM-dd';

function toLocalDate(date: Date | null): string | null {
  return date ? format(date, DATE_FORMAT) : null;
}

function fromLocalDate(date: string | null | undefined): Date | null {
  return date ? parseISO(date) : null;
}

/**
 * Creates a milestone of the project, or edits the given one. Closes with
 * `true` once saved.
 */
@Component({
  selector: 'milestone-dialog',
  imports: [
    FormField,
    FormRoot,
    TranslocoDirective,
    ApiErrorBox,
    Button,
    DialogImports,
    FormFieldImports,
    Icon,
    DatePicker,
    Input,
    LoadingButtonDirective,
    Select,
    VpTextEditor,
  ],
  template: `
    <form
      *transloco="let t; prefix: 'projects.milestoneDialog'"
      vxDialogForm
      [formRoot]="form"
    >
      <div icon="flag" vx-dialog-title>
        {{ t(data.milestone ? 'editTitle' : 'createTitle') }}
      </div>

      <div class="flex flex-col gap-2" vx-dialog-content>
        @if (error()) {
          <vx-api-error-box [apiError]="error()" />
        }

        <vx-form-field>
          <label for="project" vxLabel>{{ t('project') }}</label>
          <vx-select
            bindLabel="title"
            id="project"
            [formField]="form.project"
            [placeholder]="t('project')"
          />
        </vx-form-field>

        <vx-form-field>
          <label for="version" vxLabel>{{ t('version') }}</label>
          <input id="version" type="text" vxInput [formField]="form.version" />
          <vx-hint>{{ t('versionHint') }}</vx-hint>
        </vx-form-field>

        <vx-form-field>
          <label for="startDate" vxLabel>{{ t('startDate') }}</label>
          <vx-date-picker id="startDate" [formField]="form.startDate" />
        </vx-form-field>

        <vx-form-field>
          <label for="dueDate" vxLabel>{{ t('dueDate') }}</label>
          <vx-date-picker id="dueDate" [formField]="form.dueDate" />
        </vx-form-field>

        <vp-text-editor
          [formField]="form.description"
          [placeholder]="t('description')"
        />
      </div>

      <div align="end" vx-dialog-actions>
        <button
          type="button"
          variant="outline"
          vx-button
          [disabled]="loading()"
          (click)="onCancel()"
        >
          {{ t('cancel') }}
        </button>
        <button
          type="submit"
          vx-button
          [disabled]="loading()"
          [loading]="loading()"
        >
          <vx-icon>{{ data.milestone ? 'save' : 'add' }}</vx-icon>
          {{ t(data.milestone ? 'save' : 'create') }}
        </button>
      </div>
    </form>
  `,
})
export class MilestoneDialog {
  private readonly store = inject(ProjectsRepository);
  private readonly dialogRef = inject(DialogRef);
  protected readonly data = inject<MilestoneDialogData>(DIALOG_DATA);

  protected readonly model = signal({
    project: this.data.project as ProjectDto | null,
    version: this.data.milestone?.version ?? '',
    startDate: fromLocalDate(this.data.milestone?.startDate),
    dueDate: fromLocalDate(this.data.milestone?.dueDate),
    description: this.data.milestone?.description ?? '',
  });

  protected readonly form = form(
    this.model,
    schemaPath => {
      required(schemaPath.project);
      required(schemaPath.version);
      disabled(schemaPath.project);
    },
    {
      submission: {
        action: async f => {
          const { version, description, startDate, dueDate } = f().value();
          const project = this.data.project;
          const milestone = this.data.milestone;
          const onSuccess = () => this.dialogRef.close(true);

          if (milestone) {
            this.updateMutation.mutate(
              {
                project,
                milestone,
                request: {
                  version,
                  description,
                  // the backend keeps dates that are not sent
                  ...(startDate ? { startDate: toLocalDate(startDate) } : {}),
                  ...(dueDate ? { dueDate: toLocalDate(dueDate) } : {}),
                  // the backend resets a missing flag
                  closed: milestone.closed,
                },
              },
              { onSuccess }
            );
          } else {
            this.createMutation.mutate(
              {
                project,
                request: {
                  version,
                  description,
                  startDate: toLocalDate(startDate),
                  dueDate: toLocalDate(dueDate),
                },
              },
              { onSuccess }
            );
          }
        },
        onInvalid: focusFirstInvalidField,
      },
    }
  );

  private readonly createMutation = injectMutation(() =>
    this.store.createMilestone()
  );
  private readonly updateMutation = injectMutation(() =>
    this.store.updateMilestone()
  );
  protected readonly error = computed(() =>
    this.data.milestone
      ? this.updateMutation.error()
      : this.createMutation.error()
  );
  protected readonly loading = computed(() =>
    this.data.milestone
      ? this.updateMutation.isPending()
      : this.createMutation.isPending()
  );

  onCancel() {
    this.dialogRef.close(false);
  }
}
