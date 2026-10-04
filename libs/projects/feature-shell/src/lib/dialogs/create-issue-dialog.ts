import { Component, inject, Signal, signal } from '@angular/core';
import {
  disabled,
  form,
  FormField,
  FormRoot,
  required,
} from '@angular/forms/signals';
import { Button } from '@eam-js/components/button';
import { Checkbox } from '@eam-js/components/checkbox';
import {
  CollectionSelectComponent,
  DataLoader,
} from '@eam-js/components/collection-select';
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
import { translate, TranslocoDirective } from '@eam-js/core/i18n';
import {
  IssueDto,
  IssuePriority,
  IssuePriorityMapping,
  IssueType,
  IssueTypeMapping,
  ProjectDto,
} from '@eam-js/projects/api';
import {
  ProjectsApiService,
  ProjectsRepository,
} from '@eam-js/projects/data-access';

const initialModel = {
  project: null as ProjectDto | null,
  title: '',
  description: '',
  type: 'FEATURE' as IssueType,
  priority: 'NORMAL' as IssuePriority,
};

export interface CreateIssueDialogData {
  project?: ProjectDto;
  /**
   * If set, the issue is created as a child of this issue. The project is
   * then fixed to the project of the parent issue.
   */
  parent?: IssueDto;
}

@Component({
  selector: 'create-issue-dialog',
  imports: [
    FormField,
    FormRoot,
    TranslocoDirective,
    ApiErrorBox,
    Button,
    Checkbox,
    CollectionSelectComponent,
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
      *transloco="let t; prefix: 'projects.createIssueDialog'"
      [formRoot]="form"
    >
      <div eamx-dialog-title icon="task">
        @if (parent; as parent) {
          {{ t('dialogTitleChild', { parent: parent.businessId }) }}
        } @else {
          {{ t('dialogTitle') }}
        }
      </div>

      <div eamx-dialog-content>
        <div class="flex flex-col gap-2 pt-2">
          @if (error(); as error) {
            <eamx-api-error-box [mutation]="mutation" />
          }

          <eamx-form-field class="w-full">
            <label eamxLabel for="project">{{ t('project') }}</label>
            <eamx-collection-select
              bindLabel="title"
              filterProperty="title"
              id="project"
              orderByProperty="title"
              [dataLoader]="projectLoader"
              [formField]="form.project"
              [placeholder]="t('project')"
            />
          </eamx-form-field>

          <eamx-form-field class="w-full">
            <label eamxLabel for="type">{{ t('type') }}</label>
            <eamx-select
              bindValue="value"
              id="type"
              [formField]="form.type"
              [items]="typeOptions"
              [placeholder]="t('type')"
            />
          </eamx-form-field>

          <eamx-form-field class="w-full">
            <label eamxLabel for="priority">{{ t('priority') }}</label>

            <eamx-select
              bindValue="value"
              id="priority"
              [formField]="form.priority"
              [items]="priorityOptions"
              [placeholder]="t('priority')"
            />
          </eamx-form-field>

          <eamx-form-field class="w-full">
            <label eamxLabel for="title">{{ t('title') }}</label>
            <input eamxInput id="title" type="text" [formField]="form.title" />
            <eamx-hint>{{ t('titleHint') }}</eamx-hint>
          </eamx-form-field>

          <eamx-text-editor
            [formField]="form.description"
            [placeholder]="t('description')"
          />
        </div>
      </div>

      <div eamx-dialog-actions>
        <div class="flex items-center gap-2">
          <eamx-checkbox id="more" [(checked)]="checked" />
          <label eamxLabel for="more">
            {{ t('createMoreIssues') }}
          </label>
        </div>

        <div class="grow"></div>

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
export class CreateIssueDialog {
  private readonly store = inject(ProjectsRepository);
  private readonly dialogRef = inject(DialogRef);
  private readonly data = inject<CreateIssueDialogData>(DIALOG_DATA);

  protected readonly parent = this.data?.parent;

  protected readonly model = signal({ ...initialModel });

  protected readonly form = form(
    this.model,
    schemaPath => {
      required(schemaPath.project);
      disabled(schemaPath.project, () => !!this.parent);
      required(schemaPath.title);
      required(schemaPath.description);
      required(schemaPath.type);
      required(schemaPath.priority);
    },
    {
      submission: {
        action: async f => {
          const formValue = f().value();
          if (!formValue.project) {
            return;
          }

          this.mutation.mutate(
            {
              project: formValue.project,
              request: { ...formValue, parentId: this.parent?.id },
            },
            {
              onSuccess: () => {
                this.issueCreated = true;
                if (this.checked()) {
                  f().reset();
                  this.initFormGroup();
                } else {
                  this.dialogRef.close(this.issueCreated);
                }
              },
            }
          );
        },
        onInvalid: focusFirstInvalidField,
      },
    }
  );

  protected readonly typeOptions = Object.entries(IssueTypeMapping).map(
    ([value, label]) => ({ value, label: translate(label) })
  );
  protected readonly priorityOptions = Object.entries(IssuePriorityMapping).map(
    ([value, label]) => ({ value, label: translate(label) })
  );

  protected readonly mutation = injectMutation(() => this.store.createIssue());
  protected readonly error = this.mutation.error;
  protected readonly loading: Signal<boolean> = this.mutation.isPending;
  protected readonly checked = signal(false);

  /**
   * Indicates whether an issue has been created. This flag is used to
   * indicate the success of the issue creation process and refresh the
   * issue list on close. This happens if an issue is created,
   * followed by the creation of another issue. Then, instead, the dialog
   * is closed.
   */
  private issueCreated = false;

  // TODO move
  private readonly projectsApiService = inject(ProjectsApiService);
  protected readonly projectLoader: DataLoader<ProjectDto> = params =>
    this.projectsApiService.read(params);

  constructor() {
    this.initFormGroup();
  }

  private initFormGroup() {
    this.model.set({
      ...initialModel,
      project: this.parent?.project || this.data?.project || null,
    });
  }

  onCancel() {
    this.dialogRef.close(this.issueCreated);
  }
}
