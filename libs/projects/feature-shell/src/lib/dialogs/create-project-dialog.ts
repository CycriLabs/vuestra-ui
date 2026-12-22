import { Component, inject, Signal, signal } from '@angular/core';
import { form, FormField, FormRoot, required } from '@angular/forms/signals';
import { Visibility } from '@vuestra/access/api';
import { NewEntityAccess } from '@vuestra/access/shared';
import { Button } from '@vuestra/components/button';
import { DialogImports, DialogRef } from '@vuestra/components/dialog';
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
import { translate, TranslocoDirective } from '@vuestra/core/i18n';
import {
  CreateProjectPayloadDto,
  ProjectState,
  ProjectType,
  ProjectTypeMapping,
} from '@vuestra/projects/api';
import { ProjectsRepository } from '@vuestra/projects/data-access';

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
    NewEntityAccess,
    Select,
    VpTextEditor,
    Input,
  ],
  template: `
    <form
      *transloco="let t; prefix: 'projects.createProjectDialog'"
      vxDialogForm
      [formRoot]="form"
    >
      <div icon="work" vx-dialog-title>{{ t('dialogTitle') }}</div>

      <div class="flex flex-col gap-2" vx-dialog-content>
        @if (error(); as error) {
          <vx-api-error-box [mutation]="mutation" />
        }

        <vx-form-field>
          <label for="title" vxLabel>{{ t('title') }}</label>
          <input
            id="title"
            type="text"
            vxInput
            [formField]="form.project.title"
          />
          <vx-hint>{{ t('titleHint') }}</vx-hint>
        </vx-form-field>

        <vx-form-field>
          <label for="pattern" vxLabel>{{ t('pattern') }}</label>
          <input
            id="pattern"
            type="text"
            vxInput
            [formField]="form.identifierDefinition.pattern"
          />
        </vx-form-field>

        <vx-form-field>
          <label for="type" vxLabel>{{ t('type') }}</label>
          <vx-select
            bindValue="value"
            id="type"
            [formField]="form.project.type"
            [items]="typeOptions"
            [placeholder]="t('type')"
          />
        </vx-form-field>

        <new-entity-access
          organizationPermission="WRITE"
          [(organizationId)]="organizationId"
          [(visibility)]="visibility"
        />

        <vp-text-editor
          [formField]="form.project.description"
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
  protected readonly organizationId = signal<string | null>(null);
  protected readonly visibility = signal<Visibility>('PRIVATE');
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
            project: {
              ...formValue.project,
              organizationId: this.organizationId() ?? undefined,
              visibility: this.visibility(),
            },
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
