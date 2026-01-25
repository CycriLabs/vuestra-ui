import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatFormField, MatHint, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { Button } from '@eam-js/components/button';
import { Checkbox } from '@eam-js/components/checkbox';
import {
  CollectionSelectComponent,
  DataLoader,
} from '@eam-js/components/collection-select';
import { Label } from '@eam-js/components/form-field';
import { Icon } from '@eam-js/components/icon';
import { LoadingButtonDirective } from '@eam-js/components/loading-button';
import { ApiErrorBox } from '@eam-js/components/notification';
import { SelectComponent } from '@eam-js/components/select';
import { TextEditorComponent } from '@eam-js/components/text-editor';
import { injectMutation } from '@eam-js/core/http';
import { translate, TranslocoDirective } from '@eam-js/core/i18n';
import {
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

export interface CreateIssueDialogData {
  project?: ProjectDto;
}

@Component({
  selector: 'create-issue-dialog',
  imports: [
    FormsModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormField,
    MatHint,
    MatInput,
    MatLabel,
    TranslocoDirective,
    ApiErrorBox,
    Button,
    Checkbox,
    CollectionSelectComponent,
    Icon,
    Label,
    LoadingButtonDirective,
    SelectComponent,
    TextEditorComponent,
  ],
  template: `
    <form
      *transloco="let t; prefix: 'projects.createIssueDialog'"
      [formGroup]="formGroup"
      (ngSubmit)="onCreate()"
    >
      <div mat-dialog-title>{{ t('dialogTitle') }}</div>

      <div mat-dialog-content>
        <div class="flex flex-col gap-2 pt-2">
          @if (error(); as error) {
            <eamx-api-error-box [mutation]="mutation" />
          }

          <eamx-collection-select
            bindLabel="title"
            filterProperty="title"
            formControlName="project"
            orderByProperty="title"
            [dataLoader]="projectLoader"
            [placeholder]="t('project')"
          />

          <eamx-select
            bindValue="value"
            formControlName="type"
            [items]="typeOptions"
            [placeholder]="t('type')"
          />

          <eamx-select
            bindValue="value"
            formControlName="priority"
            [items]="priorityOptions"
            [placeholder]="t('priority')"
          />

          <mat-form-field class="w-full">
            <mat-label>{{ t('title') }}</mat-label>
            <input formControlName="title" matInput type="text" />
            <mat-hint>
              <strong> {{ t('titleHint') }} </strong>
            </mat-hint>
          </mat-form-field>

          <eamx-text-editor
            formControlName="description"
            [placeholder]="t('description')"
          />
        </div>
      </div>

      <div mat-dialog-actions>
        <div class="flex items-center gap-2">
          <eamx-checkbox id="more" [(checked)]="checked" />
          <label eamxLabel for="more">
            {{ t('createMoreIssues') }}
          </label>
        </div>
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
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateIssueDialog {
  private readonly store = inject(ProjectsRepository);
  private readonly dialogRef = inject(MatDialogRef);
  private readonly data = inject<CreateIssueDialogData>(MAT_DIALOG_DATA);

  protected readonly formGroup = new FormGroup({
    project: new FormControl<ProjectDto | null>(null, {
      validators: Validators.required,
      nonNullable: true,
    }),
    title: new FormControl<string>('', {
      validators: Validators.required,
      nonNullable: true,
    }),
    description: new FormControl<string>('', {
      validators: Validators.required,
      nonNullable: true,
    }),
    type: new FormControl<IssueType>('FEATURE', {
      validators: Validators.required,
      nonNullable: true,
    }),
    priority: new FormControl<IssuePriority>('NORMAL', {
      nonNullable: true,
      validators: Validators.required,
    }),
  });
  protected readonly typeOptions = Object.entries(IssueTypeMapping).map(
    ([value, label]) => ({ value, label: translate(label) })
  );
  protected readonly priorityOptions = Object.entries(IssuePriorityMapping).map(
    ([value, label]) => ({ value, label: translate(label) })
  );

  protected readonly mutation = injectMutation(() => this.store.createIssue());
  protected readonly error = this.mutation.error;
  protected readonly loading = this.mutation.isPending;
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
    this.formGroup.reset();
    if (this.data?.project) {
      this.formGroup.controls.project.patchValue(this.data.project);
    }
  }

  onCreate() {
    if (this.formGroup.invalid) {
      this.formGroup.markAllAsTouched();
      return;
    }

    const { project, ...payload } = this.formGroup.getRawValue();
    if (!project) {
      return;
    }

    this.mutation.mutate(
      {
        project,
        request: payload,
      },
      {
        onSuccess: () => {
          this.issueCreated = true;
          if (this.checked()) {
            this.initFormGroup();
          } else {
            this.dialogRef.close(this.issueCreated);
          }
        },
      }
    );
  }

  onCancel() {
    this.dialogRef.close(this.issueCreated);
  }
}
