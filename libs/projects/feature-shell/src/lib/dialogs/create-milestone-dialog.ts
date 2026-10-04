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
      eamxDialogForm
      [formRoot]="form"
    >
      <div eamx-dialog-title icon="flag">{{ t('dialogTitle') }}</div>

      <div class="flex flex-col gap-2" eamx-dialog-content>
        @if (error(); as error) {
          <eamx-api-error-box [mutation]="mutation" />
        }

        <eamx-form-field>
          <label eamxLabel for="project">{{ t('project') }}</label>
          <eamx-select
            bindLabel="title"
            id="project"
            [formField]="form.project"
            [placeholder]="t('project')"
          />
        </eamx-form-field>

        <eamx-form-field>
          <label eamxLabel for="version">{{ t('version') }}</label>
          <input
            eamxInput
            id="version"
            type="text"
            [formField]="form.version"
          />
          <eamx-hint>{{ t('versionHint') }}</eamx-hint>
        </eamx-form-field>

        <eamx-form-field>
          <label eamxLabel for="startDate">{{ t('startDate') }}</label>
          <input
            eamxInput
            id="startDate"
            type="date"
            [formField]="form.startDate"
          />
        </eamx-form-field>

        <eamx-form-field>
          <label eamxLabel for="dueDate">{{ t('dueDate') }}</label>
          <input
            eamxInput
            id="dueDate"
            type="date"
            [formField]="form.dueDate"
          />
        </eamx-form-field>

        <eamx-text-editor
          [formField]="form.description"
          [placeholder]="t('description')"
        />
      </div>

      <div align="end" eamx-dialog-actions>
        <button
          eamx-button
          type="button"
          variant="outline"
          [disabled]="loading()"
          (click)="onCancel()"
        >
          {{ t('cancel') }}
        </button>
        <button
          eamx-button
          type="submit"
          [disabled]="loading()"
          [loading]="loading()"
        >
          <eamx-icon>add</eamx-icon>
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
