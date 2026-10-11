import { Component, inject, Signal, signal } from '@angular/core';
import {
  disabled,
  form,
  FormField,
  FormRoot,
  required,
} from '@angular/forms/signals';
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
import { ApiErrorBox } from '@eam-js/components/notification';
import { Select } from '@eam-js/components/select';
import { TextEditorComponent } from '@eam-js/components/text-editor';
import { injectMutation } from '@eam-js/core/http';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { ProjectDto } from '@eam-js/projects/api';
import { ProjectsRepository } from '@eam-js/projects/data-access';

export interface CreateMilestoneDialogData {
  project: ProjectDto;
}

@Component({
  selector: 'create-milestone-dialog',
  imports: [
    FormField,
    FormRoot,
    TranslocoDirective,
    ApiErrorBox,
    Button,
    DialogImports,
    FormFieldImports,
    Icon,
    Input,
    LoadingButtonDirective,
    Select,
    TextEditorComponent,
  ],
  template: `
    <form
      *transloco="let t; prefix: 'projects.createMilestoneDialog'"
      vxDialogForm
      [formRoot]="form"
    >
      <div icon="flag" vx-dialog-title>{{ t('dialogTitle') }}</div>

      <div class="flex flex-col gap-2" vx-dialog-content>
        @if (error(); as error) {
          <vx-api-error-box [mutation]="mutation" />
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
          <input
            id="startDate"
            type="date"
            vxInput
            [formField]="form.startDate"
          />
        </vx-form-field>

        <vx-form-field>
          <label for="dueDate" vxLabel>{{ t('dueDate') }}</label>
          <input id="dueDate" type="date" vxInput [formField]="form.dueDate" />
        </vx-form-field>

        <vx-text-editor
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
          <vx-icon>add</vx-icon>
          {{ t('create') }}
        </button>
      </div>
    </form>
  `,
})
export class CreateMilestoneDialog {
  private readonly store = inject(ProjectsRepository);
  private readonly dialogRef = inject(DialogRef);
  private readonly data = inject<CreateMilestoneDialogData>(DIALOG_DATA);

  protected readonly model = signal({
    project: null as ProjectDto | null,
    version: '',
    startDate: null as Date | null,
    dueDate: null as Date | null,
    description: '',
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
          const formValue = f().value();
          if (!this.data.project) {
            return;
          }

          this.mutation.mutate(
            {
              project: this.data.project,
              request: {
                ...formValue,
                startDate: formValue.startDate
                  ? formValue.startDate.toISOString()
                  : null,
                dueDate: formValue.dueDate
                  ? formValue.dueDate.toISOString()
                  : null,
              },
            },
            {
              onSuccess: () => this.dialogRef.close(true),
            }
          );
        },
        onInvalid: focusFirstInvalidField,
      },
    }
  );

  protected readonly mutation = injectMutation(() =>
    this.store.createMilestone()
  );
  protected readonly error = this.mutation.error;
  protected readonly loading: Signal<boolean> = this.mutation.isPending;

  constructor() {
    if (this.data?.project) {
      this.model.set({
        ...this.model(),
        project: this.data.project,
      });
    }
  }

  onCancel() {
    this.dialogRef.close(false);
  }
}
