import { Component, inject, Signal, signal } from '@angular/core';
import { form, FormField, FormRoot, required } from '@angular/forms/signals';
import { Button } from '@eam-js/components/button';
import { DialogImports, DialogRef } from '@eam-js/components/dialog';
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
import { translate, TranslocoDirective } from '@eam-js/core/i18n';
import {
  CreateProjectPayloadDto,
  ProjectState,
  ProjectType,
  ProjectTypeMapping,
} from '@eam-js/projects/api';
import { ProjectsRepository } from '@eam-js/projects/data-access';

@Component({
  selector: 'create-project-dialog',
  imports: [
    FormField,
    FormRoot,
    TranslocoDirective,
    ApiErrorBox,
    Button,
    DialogImports,
    FormFieldImports,
    Icon,
    LoadingButtonDirective,
    Select,
    TextEditorComponent,
    Input,
  ],
  template: `
    <form
      *transloco="let t; prefix: 'projects.createProjectDialog'"
      [formRoot]="form"
    >
      <div eamx-dialog-title icon="work">{{ t('dialogTitle') }}</div>

      <div eamx-dialog-content>
        <div class="flex flex-col gap-2 pt-2">
          @if (error(); as error) {
            <eamx-api-error-box [mutation]="mutation" />
          }

          <eamx-form-field class="w-full">
            <label eamxLabel for="title">{{ t('title') }}</label>
            <input
              eamxInput
              id="title"
              type="text"
              [formField]="form.project.title"
            />
            <eamx-hint>{{ t('titleHint') }}</eamx-hint>
          </eamx-form-field>

          <eamx-form-field class="w-full">
            <label eamxLabel for="pattern">{{ t('pattern') }}</label>
            <input
              eamxInput
              id="pattern"
              type="text"
              [formField]="form.identifierDefinition.pattern"
            />
          </eamx-form-field>

          <eamx-form-field class="w-full">
            <label eamxLabel for="type">{{ t('type') }}</label>
            <eamx-select
              bindValue="value"
              id="type"
              [formField]="form.project.type"
              [items]="typeOptions"
              [placeholder]="t('type')"
            />
          </eamx-form-field>

          <eamx-text-editor
            [formField]="form.project.description"
            [placeholder]="t('description')"
          />
        </div>
      </div>

      <div align="end" eamx-dialog-actions>
        <button
          eamx-button
          tabIndex="-1"
          type="button"
          variant="outline"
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
export class CreateProjectDialog {
  private readonly dialogRef = inject(DialogRef);
  private readonly projectsRepository = inject(ProjectsRepository);

  protected readonly model = signal({
    project: {
      title: '',
      description: '',
      state: 'ACTIVE' as ProjectState,
      type: 'SOFTWARE' as ProjectType,
    },
    identifierDefinition: {
      pattern: '',
    },
  });
  protected readonly form = form(
    this.model,
    schemaPath => {
      required(schemaPath.project.title);
      required(schemaPath.project.state);
      required(schemaPath.project.type);
      required(schemaPath.identifierDefinition.pattern);
    },
    {
      submission: {
        action: async f => {
          const formValue = f().value();

          const payload = {
            ...formValue,
            identifierDefinition: {
              ...formValue.identifierDefinition,
              patternId: formValue.identifierDefinition.pattern,
            },
          } satisfies CreateProjectPayloadDto;

          this.mutation.mutate(
            { payload },
            {
              onSuccess: () => this.dialogRef.close(true),
            }
          );
        },
        onInvalid: focusFirstInvalidField,
      },
    }
  );

  readonly mutation = injectMutation(() =>
    this.projectsRepository.createProject()
  );
  protected readonly error = this.mutation.error;
  protected readonly loading: Signal<boolean> = this.mutation.isPending;

  protected readonly typeOptions = Object.entries(ProjectTypeMapping).map(
    ([value, label]) => ({ value, label: translate(label) })
  );

  onCancel() {
    this.dialogRef.close(false);
  }
}
