import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatFormField, MatHint, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { Button } from '@eam-js/components/button';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@eam-js/components/dialog';
import { Icon } from '@eam-js/components/icon';
import { LoadingButtonDirective } from '@eam-js/components/loading-button';
import { ApiErrorBox } from '@eam-js/components/notification';
import { SelectComponent } from '@eam-js/components/select';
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
    ReactiveFormsModule,
    MatDialogModule,
    MatFormField,
    MatHint,
    MatInput,
    MatLabel,
    TranslocoDirective,
    ApiErrorBox,
    Button,
    Icon,
    SelectComponent,
    LoadingButtonDirective,
    TextEditorComponent,
  ],
  template: `
    <form
      *transloco="let t; prefix: 'projects.createMilestoneDialog'"
      [formGroup]="formGroup"
      (ngSubmit)="onCreate()"
    >
      <div mat-dialog-title>{{ t('dialogTitle') }}</div>

      <div mat-dialog-content>
        <div class="flex flex-col gap-2 pt-2">
          @if (error(); as error) {
            <eamx-api-error-box [mutation]="mutation" />
          }

          <eamx-select
            bindLabel="title"
            filterProperty="title"
            formControlName="project"
            [disabled]="true"
            [placeholder]="t('project')"
          />

          <mat-form-field class="w-full">
            <mat-label>{{ t('version') }}</mat-label>
            <input formControlName="version" matInput type="text" />
            <mat-hint>
              <strong> {{ t('versionHint') }} </strong>
            </mat-hint>
          </mat-form-field>

          <mat-form-field class="w-full">
            <mat-label>{{ t('startDate') }}</mat-label>
            <input formControlName="startDate" matInput type="date" />
          </mat-form-field>

          <mat-form-field class="w-full">
            <mat-label>{{ t('dueDate') }}</mat-label>
            <input formControlName="dueDate" matInput type="date" />
          </mat-form-field>

          <eamx-text-editor
            formControlName="description"
            [placeholder]="t('description')"
          />
        </div>
      </div>

      <div mat-dialog-actions>
        <button
          eamx-button
          tabIndex="-1"
          type="button"
          variant="outline"
          (click)="onCancel()"
        >
          {{ t('cancel') }}
        </button>
        <button eamx-button type="submit" [loading]="loading()">
          <eamx-icon>add</eamx-icon>
          {{ t('create') }}
        </button>
      </div>
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateMilestoneDialog {
  private readonly store = inject(ProjectsRepository);
  private readonly dialogRef = inject(MatDialogRef);
  private readonly data = inject<CreateMilestoneDialogData>(MAT_DIALOG_DATA);

  protected readonly formGroup = new FormGroup({
    project: new FormControl<ProjectDto | null>(null, {
      validators: Validators.required,
      nonNullable: true,
    }),
    version: new FormControl<string>('', {
      validators: Validators.required,
      nonNullable: true,
    }),
    startDate: new FormControl<Date | null>(null),
    dueDate: new FormControl<Date | null>(null),
    description: new FormControl<string>(''),
  });

  protected readonly mutation = injectMutation(() =>
    this.store.createMilestone()
  );
  protected readonly error = this.mutation.error;
  protected readonly loading = this.mutation.isPending;

  constructor() {
    if (this.data.project) {
      this.formGroup.controls.project.patchValue(this.data.project);
      this.formGroup.controls.project.disable();
    }
  }

  onCreate() {
    if (this.formGroup.invalid) {
      this.formGroup.markAllAsTouched();
      return;
    }

    const { ...payload } = this.formGroup.getRawValue();
    if (!this.data.project) {
      return;
    }

    this.mutation.mutate(
      {
        project: this.data.project,
        request: {
          ...payload,
          startDate: payload.startDate ? payload.startDate.toISOString() : null,
          dueDate: payload.dueDate ? payload.dueDate.toISOString() : null,
        },
      },
      {
        onSuccess: () => this.dialogRef.close(true),
      }
    );
  }

  onCancel() {
    this.dialogRef.close(false);
  }
}
