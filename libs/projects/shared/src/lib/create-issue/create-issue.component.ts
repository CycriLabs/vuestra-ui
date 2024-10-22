import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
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
import { LoadingButtonModule } from '@eam-js/components/loading-button';
import { SelectComponent } from '@eam-js/components/select';
import { TextEditorModule } from '@eam-js/components/text-editor';
import { ToastModule, ToastService } from '@eam-js/components/toast';
import { createPayload } from '@eam-js/core/processes';
import {
  IssueDto,
  IssuePriority,
  IssueType,
  IssueTypeNames,
  ProjectDto,
} from '@eam-js/projects/api';
import {
  ProjectIssuesApiService,
  ProjectsApiService,
} from '@eam-js/projects/data-access';
import { indicate } from '@eam-js/utilities/rxjs';
import { BehaviorSubject } from 'rxjs';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatDividerModule,
    MatFormFieldModule,
    MatInputModule,
    CollectionSelectComponent,
    LoadingButtonModule,
    SelectComponent,
    TextEditorModule,
    ToastModule,
  ],
  selector: 'create-issue',
  templateUrl: 'create-issue.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateIssueComponent {
  @Input() set project(value: ProjectDto | null) {
    this._project = value;
    this.formGroup.controls.project.patchValue(value);
  }

  get project() {
    return this._project;
  }

  private _project: ProjectDto | null = null;

  @Output() created = new EventEmitter<IssueDto>();
  @Output() cancel = new EventEmitter<void>();

  loading$ = new BehaviorSubject<boolean>(false);

  projectLoader: DataLoader<ProjectDto> = params =>
    this.projectsApiService.read(params);

  formGroup = new FormGroup({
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
    }),
  });
  typeOptions = Object.values(IssueType).map(type => ({
    value: type,
    label: IssueTypeNames[type],
  }));

  constructor(
    private readonly projectIssuesApiService: ProjectIssuesApiService,
    private readonly projectsApiService: ProjectsApiService,
    private readonly toastService: ToastService
  ) {}

  onSubmit() {
    if (this.formGroup.invalid) {
      this.formGroup.markAllAsTouched();
      return;
    }

    const { project, ...payload } = this.formGroup.getRawValue();
    this.projectIssuesApiService
      .create(project!.slug, createPayload(payload))
      .pipe(indicate(loading => this.loading$.next(loading)))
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
