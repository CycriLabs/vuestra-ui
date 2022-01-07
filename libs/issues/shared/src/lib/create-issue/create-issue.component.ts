import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { IssueDto } from '@eam-js/issues/api';
import { IssuesApiService } from '@eam-js/issues/data-access';
import { ProjectDto } from '@eam-js/projects/api';

@Component({
  selector: 'create-issue',
  templateUrl: 'create-issue.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateIssueComponent {
  @Input() project: ProjectDto | null = null;

  @Output() created = new EventEmitter<IssueDto>();

  formGroup = this.formBuilder.group({
    title: [],
    description: [],
  });

  constructor(
    private readonly formBuilder: FormBuilder,
    private readonly issuesApiService: IssuesApiService
  ) {}

  onSubmit() {
    if (this.formGroup.invalid) {
      this.formGroup.markAllAsTouched();
      return;
    }

    this.issuesApiService
      .create({
        title: this.formGroup.value.title,
        description: this.formGroup.value.description,
        project: { id: this.project?.id },
      })
      .subscribe(result => this.created.emit(result));
  }
}
