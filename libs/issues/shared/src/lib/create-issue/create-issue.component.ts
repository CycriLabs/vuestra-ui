import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { IssuesApiService } from '@eam-js/issues/data-access';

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
      })
      .subscribe(result => console.log('jup saved', result));
  }
}
