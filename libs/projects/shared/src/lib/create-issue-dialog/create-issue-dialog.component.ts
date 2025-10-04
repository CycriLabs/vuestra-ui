import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { IssueDto, ProjectDto } from '@eam-js/projects/api';
import { CreateIssueComponent } from '../create-issue/create-issue.component';

export interface CreateIssueDialogData {
  project: ProjectDto;
}

@Component({
  selector: 'create-issue-dialog',
  imports: [MatDialogModule, CreateIssueComponent],
  template: `
    <div mat-dialog-content>
      <create-issue
        [project]="project"
        (cancel)="onCancel()"
        (created)="onCreated($event)"
      />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateIssueDialogComponent {
  readonly dialogRef =
    inject<MatDialogRef<CreateIssueDialogComponent, IssueDto | undefined>>(
      MatDialogRef
    );
  readonly data = inject<CreateIssueDialogData>(MAT_DIALOG_DATA);

  onCreated(issue: IssueDto) {
    this.dialogRef.close(issue);
  }

  onCancel() {
    this.dialogRef.close();
  }

  get project() {
    return this.data?.project;
  }
}
