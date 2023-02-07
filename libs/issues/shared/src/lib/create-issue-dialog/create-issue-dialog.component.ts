import { ChangeDetectionStrategy, Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { IssueDto } from '@eam-js/issues/api';
import { ProjectDto } from '@eam-js/projects/api';

@Component({
  selector: 'create-issue-dialog',
  templateUrl: 'create-issue-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateIssueDialogComponent {
  constructor(
    private readonly dialogRef: MatDialogRef<CreateIssueDialogComponent>,
    @Inject(MAT_DIALOG_DATA) private readonly data: { project: ProjectDto }
  ) {}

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
