import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import {
  MatError,
  MatFormField,
  MatHint,
  MatLabel,
} from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { LoadingButtonDirective } from '@eam-js/components/loading-button';
import { ApiErrorBox } from '@eam-js/components/notification';
import { SelectComponent } from '@eam-js/components/select';
import { TextEditorComponent } from '@eam-js/components/text-editor';
import { translate, TranslocoDirective } from '@eam-js/core/i18n';
import {
  CreateProjectPayloadDto,
  ProjectState,
  ProjectType,
  ProjectTypeMapping,
} from '@eam-js/projects/api';
import { ProjectsOverviewStore } from '../projects-overview/projects-overview-store';

@Component({
  selector: 'create-project-dialog',
  imports: [
    ReactiveFormsModule,
    MatButton,
    MatDialogModule,
    MatError,
    MatFormField,
    MatHint,
    MatInput,
    MatIcon,
    MatLabel,
    TranslocoDirective,
    ApiErrorBox,
    SelectComponent,
    TextEditorComponent,
    LoadingButtonDirective,
  ],
  template: `
    <form
      *transloco="let t; prefix: 'projects.createProjectDialog'"
      [formGroup]="formGroup"
      (ngSubmit)="onCreate()"
    >
      <div mat-dialog-title>{{ t('dialogTitle') }}</div>

      <div class="d-flex flex-column gap-2 pt-2" mat-dialog-content>
        @if (error(); as error) {
          <eamx-api-error-box [mutation]="mutation" />
        }

        <div formGroupName="project">
          <mat-form-field class="w-100">
            <mat-label>{{ t('title') }}</mat-label>
            <input formControlName="title" matInput type="text" />
            @if (isInvalid('title')) {
              <mat-error>{{ t('titleError') }}</mat-error>
            } @else {
              <mat-hint> {{ t('titleHint') }} </mat-hint>
            }
          </mat-form-field>
        </div>

        <div formGroupName="identifierDefinition">
          <mat-form-field class="w-100">
            <mat-label>{{ t('pattern') }}</mat-label>
            <input formControlName="pattern" matInput type="text" />
          </mat-form-field>
        </div>

        <div formGroupName="project">
          <eamx-select
            bindValue="value"
            formControlName="type"
            [items]="typeOptions"
            [placeholder]="t('type')"
          />

          <eamx-text-editor
            formControlName="description"
            [placeholder]="t('description')"
          />
        </div>
      </div>

      <div mat-dialog-actions>
        <button
          mat-stroked-button
          tabIndex="-1"
          type="button"
          (click)="onCancel()"
        >
          {{ t('cancel') }}
        </button>

        <button mat-raised-button type="submit" [loading]="loading()">
          <mat-icon>add</mat-icon>
          {{ t('create') }}
        </button>
      </div>
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateProjectDialog {
  private readonly store = inject(ProjectsOverviewStore);
  private readonly dialogRef = inject(MatDialogRef);

  protected readonly formGroup = new FormGroup({
    project: new FormGroup({
      title: new FormControl<string>('', {
        validators: Validators.required,
        nonNullable: true,
      }),
      description: new FormControl<string>('', {
        validators: Validators.required,
        nonNullable: true,
      }),
      state: new FormControl<ProjectState>('ACTIVE', {
        validators: Validators.required,
        nonNullable: true,
      }),
      type: new FormControl<ProjectType>('SOFTWARE', {
        validators: Validators.required,
        nonNullable: true,
      }),
    }),
    identifierDefinition: new FormGroup({
      pattern: new FormControl<string>('', {
        validators: Validators.required,
        nonNullable: true,
      }),
      patternId: new FormControl<string>('', {
        validators: Validators.required,
        nonNullable: true,
      }),
    }),
  });

  protected readonly mutation = this.store.createProjectMutation;
  protected readonly error = this.store.createProjectMutation.error;
  protected readonly loading = this.store.createProjectMutation.isPending;

  protected readonly typeOptions = Object.entries(ProjectTypeMapping).map(
    ([value, label]) => ({ value, label: translate(label) })
  );

  constructor() {
    // Sync patternId with pattern value
    const pattern = toSignal(
      this.formGroup.controls.identifierDefinition.controls.pattern
        .valueChanges,
      { initialValue: '' }
    );
    effect(() =>
      this.formGroup.controls.identifierDefinition.controls.patternId.patchValue(
        pattern()
      )
    );
  }

  onCreate() {
    if (this.formGroup.invalid) {
      this.formGroup.markAllAsTouched();
      return;
    }

    const payload = {
      ...this.formGroup.getRawValue(),
    } satisfies CreateProjectPayloadDto;

    this.store.createProjectMutation.mutate(
      { payload },
      {
        onSuccess: () => this.dialogRef.close(true),
      }
    );
  }

  onCancel() {
    this.dialogRef.close(false);
  }

  protected isInvalid(controlName: string) {
    const control = this.formGroup.get(controlName);
    return control?.invalid && control.touched;
  }
}
