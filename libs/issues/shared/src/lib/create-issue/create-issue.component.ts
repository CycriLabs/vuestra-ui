import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { DataLoader } from '@eam-js/components/collection-select';
import { ToastService } from '@eam-js/components/toast';
import {
  IssueDto,
  IssuePriority,
  IssueType,
  IssueTypeNames,
} from '@eam-js/issues/api';
import { ProjectDto } from '@eam-js/projects/api';
import {
  ProjectIssuesApiService,
  ProjectsApiService,
} from '@eam-js/projects/data-access';
import { indicate } from '@eam-js/utilities/rxjs';
import { BehaviorSubject } from 'rxjs';

@Component({
  selector: 'create-issue',
  templateUrl: 'create-issue.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateIssueComponent {
  @Input() project: ProjectDto | null = null;

  @Output() created = new EventEmitter<IssueDto>();
  @Output() cancel = new EventEmitter<void>();

  loading$ = new BehaviorSubject<boolean>(false);

  projectLoader: DataLoader<ProjectDto> = params =>
    this.projectsApiService.read(params);

  formGroup = new FormGroup({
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
    if (this.formGroup.invalid || !this.project) {
      this.formGroup.markAllAsTouched();
      return;
    }

    this.projectIssuesApiService
      .create(this.project.slug, this.formGroup.getRawValue())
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
