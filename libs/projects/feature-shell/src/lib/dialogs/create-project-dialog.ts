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
import {
  MatError,
  MatFormField,
  MatHint,
  MatLabel,
} from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { Button } from '@eam-js/components/button';
import { MatDialogModule, MatDialogRef } from '@eam-js/components/dialog';
import { Icon } from '@eam-js/components/icon';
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
    ReactiveFormsModule,
    MatDialogModule,
    MatError,
    MatFormField,
    MatHint,
    MatInput,
    MatLabel,
    TranslocoDirective,
    ApiErrorBox,
    Button,
    Icon,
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

      <div mat-dialog-content>
        <div class="flex flex-col gap-2 pt-2">
          @if (error(); as error) {
            <eamx-api-error-box [mutation]="mutation" />
          }

          <div formGroupName="project">
            <mat-form-field class="w-full">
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
            <mat-form-field class="w-full">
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
export class CreateProjectDialog {
  private readonly dialogRef = inject(MatDialogRef);
  private readonly projectsRepository = inject(ProjectsRepository);

  protected readonly formGroup = new FormGroup({
    project: new FormGroup({
      title: new FormControl<string>('', {
        validators: Validators.required,
        nonNullable: true,
      }),
      description: new FormControl<string>(''),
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

  readonly mutation = injectMutation(() =>
    this.projectsRepository.createProject()
  );
  protected readonly error = this.mutation.error;
  protected readonly loading = this.mutation.isPending;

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

    this.mutation.mutate(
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
