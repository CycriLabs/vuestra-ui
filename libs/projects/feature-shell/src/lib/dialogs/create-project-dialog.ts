import {
  ChangeDetectionStrategy,
  Component,
  inject,
  Signal,
  signal,
} from '@angular/core';
import { form, FormField, FormRoot, required } from '@angular/forms/signals';
import { Button } from '@eam-js/components/button';
import { DialogImports, DialogRef } from '@eam-js/components/dialog';
import { FormFieldImports } from '@eam-js/components/form-field';
import { Icon } from '@eam-js/components/icon';
import { Input } from '@eam-js/components/input';
import { LoadingButtonDirective } from '@eam-js/components/loading-button';
import { ApiErrorBox } from '@eam-js/components/notification';
import { SelectComponent } from '@eam-js/components/select';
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
    SelectComponent,
    TextEditorComponent,
    Input,
  ],
  template: `
    <form
      *transloco="let t; prefix: 'projects.createProjectDialog'"
      [formRoot]="form"
    >
      <div vx-dialog-title>{{ t('dialogTitle') }}</div>

      <div vx-dialog-content>
        <div class="flex flex-col gap-2 pt-2">
          @if (error(); as error) {
            <vx-api-error-box [mutation]="mutation" />
          }

          <vx-form-field class="w-full">
            <label for="title" vxLabel>{{ t('title') }}</label>
            <input type="text" vxInput [formField]="form.project.title" />
            @if (form.project.title().invalid()) {
              <vx-error>{{ t('titleError') }}</vx-error>
            } @else {
              <vx-hint> {{ t('titleHint') }} </vx-hint>
            }
          </vx-form-field>

          <vx-form-field class="w-full">
            <label for="pattern" vxLabel>{{ t('pattern') }}</label>
            <input
              type="text"
              vxInput
              [formField]="form.identifierDefinition.pattern"
            />
          </vx-form-field>

          <vx-select
            bindValue="value"
            [formField]="form.project.type"
            [items]="typeOptions"
            [placeholder]="t('type')"
          />

          <vx-text-editor
            formControlName="description"
            [placeholder]="t('description')"
          />
        </div>
      </div>

      <div align="end" vx-dialog-actions>
        <button
          tabIndex="-1"
          type="button"
          variant="outline"
          vx-button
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
  changeDetection: ChangeDetectionStrategy.OnPush,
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
