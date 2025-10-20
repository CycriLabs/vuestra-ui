import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import {
  CollectionSelectComponent,
  DataLoader,
} from '@eam-js/components/collection-select';
import { LoadingButtonDirective } from '@eam-js/components/loading-button';
import { SelectComponent } from '@eam-js/components/select';
import { TextEditorComponent } from '@eam-js/components/text-editor';
import { ToastService } from '@eam-js/components/toast';
import { translate } from '@eam-js/core/i18n';
import { createPayload } from '@eam-js/core/processes';
import {
  IssueDto,
  IssuePriority,
  IssuePriorityMapping,
  IssueType,
  IssueTypeMapping,
  ProjectDto,
} from '@eam-js/projects/api';
import {
  ProjectIssuesApiService,
  ProjectsApiService,
} from '@eam-js/projects/data-access';
import { indicate } from '@eam-js/utilities/rxjs';

@Component({
  selector: 'create-issue',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatDividerModule,
    MatFormFieldModule,
    MatInputModule,
    CollectionSelectComponent,
    LoadingButtonDirective,
    SelectComponent,
    TextEditorComponent,
  ],
  template: `
    <form
      class="d-flex flex-column gap-3"
      [formGroup]="formGroup"
      (ngSubmit)="onSubmit()"
    >
      <eamx-collection-select
        bindLabel="title"
        filterProperty="title"
        formControlName="project"
        orderByProperty="title"
        placeholder="Project"
        [dataLoader]="projectLoader"
      />

      <eamx-select
        bindValue="value"
        formControlName="type"
        placeholder="Issue Type"
        [items]="typeOptions"
      />

      <eamx-select
        bindValue="value"
        formControlName="priority"
        placeholder="Priority"
        [items]="priorityOptions"
      />

      <mat-form-field class="w-100">
        <mat-label>Short Summary</mat-label>
        <input formControlName="title" matInput type="text" />
        <mat-hint align="start">
          <strong
            >Concisely summarize the issue in one or two sentences.</strong
          >
        </mat-hint>
      </mat-form-field>

      <eamx-text-editor
        formControlName="description"
        placeholder="Describe the issue..."
      />

      <div class="form--button-container">
        <button mat-stroked-button type="button" (click)="onCancel()">
          Cancel
        </button>
        <button mat-raised-button type="submit" [loading]="loading()">
          Create
        </button>
      </div>
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateIssueComponent {
  readonly project = input<ProjectDto | null>(null);

  readonly created = output<IssueDto>();
  // TODO: rename output
  // eslint-disable-next-line @angular-eslint/no-output-native
  readonly cancel = output<void>();

  private readonly projectsApiService = inject(ProjectsApiService);
  private readonly projectIssuesApiService = inject(ProjectIssuesApiService);
  private readonly toastService = inject(ToastService);

  readonly loading = signal(false);

  protected readonly projectLoader: DataLoader<ProjectDto> = params =>
    this.projectsApiService.read(params);

  protected readonly formGroup = new FormGroup({
    project: new FormControl<ProjectDto | null>(null, {
      validators: Validators.required,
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

  constructor() {
    effect(() => {
      this.formGroup.controls.project.patchValue(this.project());
    });
  }

  onSubmit() {
    if (this.formGroup.invalid) {
      this.formGroup.markAllAsTouched();
      return;
    }

    const { project, ...payload } = this.formGroup.getRawValue();
    this.projectIssuesApiService
      .create(project!.slug, createPayload(payload))
      .pipe(indicate(loading => this.loading.set(loading)))
      .subscribe({
        next: result => this.created.emit(result),
        error: (err: Error) =>
          this.toastService.error({ message: err.message }),
      });
  }

  onCancel() {
    this.cancel.emit();
  }
}
