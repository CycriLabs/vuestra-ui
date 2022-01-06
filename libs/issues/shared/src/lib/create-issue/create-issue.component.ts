import { ChangeDetectionStrategy, Component, Inject } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { IssuesApiService } from '@eam-js/issues/data-access';
import { ProjectDto } from '@eam-js/projects/api';

@Component({
  selector: 'create-issue',
  templateUrl: 'create-issue.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateIssueComponent {
  formGroup = this.formBuilder.group({
    title: [],
    description: [],
  });

  constructor(
    private readonly formBuilder: FormBuilder,
    private readonly issuesApiService: IssuesApiService,
    @Inject(MAT_DIALOG_DATA) private readonly data: { project: ProjectDto }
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
        project: { id: this.data.project.id },
      })
      .subscribe(result => console.log('jup saved', result));
  }
}
