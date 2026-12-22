import { Component, ElementRef, inject, Signal, signal } from '@angular/core';
import {
  disabled,
  form,
  FormField,
  FormRoot,
  required,
  validate,
} from '@angular/forms/signals';
import { Button } from '@vuestra/components/button';
import { Checkbox } from '@vuestra/components/checkbox';
import {
  CollectionSelectComponent,
  DataLoader,
} from '@vuestra/components/collection-select';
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
import { translate, TranslocoDirective } from '@vuestra/core/i18n';
import {
  IssueDto,
  IssuePriority,
  IssuePriorityMapping,
  IssueType,
  IssueTypeMapping,
  ProjectDto,
} from '@vuestra/projects/api';
import {
  ProjectsApiService,
  ProjectsRepository,
} from '@vuestra/projects/data-access';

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
    VpTextEditor,
  ],
  template: `
    <form
      *transloco="let t; prefix: 'projects.createIssueDialog'"
      vxDialogForm
      [formRoot]="form"
    >
      <div icon="task" vx-dialog-title>
        @if (parent; as parent) {
          {{ t('dialogTitleChild', { parent: parent.businessId }) }}
        } @else {
          {{ t('dialogTitle') }}
        }
      </div>

      <div class="flex flex-col gap-2" vx-dialog-content>
        @if (error(); as error) {
          <vx-api-error-box [mutation]="mutation" />
        }

        <vx-form-field>
          <label for="project" vxLabel>{{ t('project') }}</label>
          <vx-collection-select
            bindLabel="title"
            filterProperty="title"
            id="project"
            orderByProperty="title"
            [dataLoader]="projectLoader"
            [formField]="form.project"
            [placeholder]="t('project')"
          />
        </vx-form-field>

        <vx-form-field>
          <label for="type" vxLabel>{{ t('type') }}</label>
          <vx-select
            bindValue="value"
            id="type"
            [formField]="form.type"
            [items]="typeOptions"
            [placeholder]="t('type')"
          />
        </vx-form-field>

        <vx-form-field>
          <label for="priority" vxLabel>{{ t('priority') }}</label>

          <vx-select
            bindValue="value"
            id="priority"
            [formField]="form.priority"
            [items]="priorityOptions"
            [placeholder]="t('priority')"
          />
        </vx-form-field>

        <vx-form-field>
          <label for="title" vxLabel>{{ t('title') }}</label>
          <input id="title" type="text" vxInput [formField]="form.title" />
          <vx-hint>{{ t('titleHint') }}</vx-hint>
        </vx-form-field>

        <vp-text-editor
          [formField]="form.description"
          [placeholder]="t('description')"
        />
      </div>

      <div vx-dialog-actions>
        <div class="flex items-center gap-2">
          <vx-checkbox id="more" [(checked)]="checked" />
          <label for="more" vxLabel>
            {{ t('createMoreIssues') }}
          </label>
        </div>

        <div class="grow"></div>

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
export class CreateIssueDialog {
  private readonly store = inject(ProjectsRepository);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly dialogRef = inject(DialogRef);
  private readonly data = inject<CreateIssueDialogData>(DIALOG_DATA);

  protected readonly parent = this.data?.parent;

  protected readonly model = signal({ ...initialModel });

  protected readonly form = form(
    this.model,
    schemaPath => {
      required(schemaPath.project);
      validate(schemaPath.project, ({ value }) =>
        value()?.myPermission === 'READ'
          ? {
              kind: 'readonly',
              message: translate('projects.createIssueDialog.projectReadonly'),
            }
          : undefined
      );
      disabled(schemaPath.project, { when: () => !!this.parent });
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
        onInvalid: field => {
          const readonly = this.form
            .project()
            .errors()
            .some(error => error.kind === 'readonly');
          // focusing the select would open it, on top of the error
          const project =
            this.element.nativeElement.querySelector<HTMLElement>('#project');
          if (readonly && project) {
            project.focus();
          } else {
            focusFirstInvalidField(field);
          }
        },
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
