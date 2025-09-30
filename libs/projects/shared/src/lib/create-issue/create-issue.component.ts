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
import { createPayload } from '@eam-js/core/processes';
import {
  IssueDto,
  IssuePriority,
  IssuePriorityNames,
  IssueType,
  IssueTypeNames,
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
  templateUrl: 'create-issue.component.html',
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
    type: new FormControl<IssueType>(IssueType.FEATURE, {
      validators: Validators.required,
      nonNullable: true,
    }),
    priority: new FormControl<IssuePriority>(IssuePriority.NORMAL, {
      nonNullable: true,
      validators: Validators.required,
    }),
  });
  protected readonly typeOptions = Object.values(IssueType).map(type => ({
    value: type,
    label: IssueTypeNames[type],
  }));
  protected readonly priorityOptions = Object.values(IssuePriority).map(
    priority => ({
      value: priority,
      label: IssuePriorityNames[priority],
    })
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
