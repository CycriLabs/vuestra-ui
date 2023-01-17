import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';
import { UntypedFormBuilder, Validators } from '@angular/forms';
import { DataLoader } from '@eam-js/components/collection-select';
import { ToastService } from '@eam-js/components/toast';
import { IssueDto, IssueType, IssueTypeNames } from '@eam-js/issues/api';
import { IssuesApiService } from '@eam-js/issues/data-access';
import { ProjectDto } from '@eam-js/projects/api';
import { ProjectsApiService } from '@eam-js/projects/data-access';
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

  formGroup = this.formBuilder.group({
    title: ['', Validators.required],
    description: ['', Validators.required],
    type: [IssueType.FEATURE, Validators.required],
  });
  typeOptions = Object.values(IssueType).map(type => ({
    value: type,
    label: IssueTypeNames[type],
  }));

  constructor(
    private readonly formBuilder: UntypedFormBuilder,
    private readonly issuesApiService: IssuesApiService,
    private readonly projectsApiService: ProjectsApiService,
    private readonly toastService: ToastService
  ) {}

  onSubmit() {
    if (this.formGroup.invalid || !this.project) {
      this.formGroup.markAllAsTouched();
      return;
    }

    this.issuesApiService
      .create({
        title: this.formGroup.value.title,
        description: this.formGroup.value.description,
        type: this.formGroup.value.type,
        project: { slug: this.project.slug },
      })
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
