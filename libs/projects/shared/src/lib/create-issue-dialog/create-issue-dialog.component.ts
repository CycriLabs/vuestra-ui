import { ChangeDetectionStrategy, Component, Inject } from '@angular/core';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { IssueDto, ProjectDto } from '@eam-js/projects/api';
import { CreateIssueComponent } from '../create-issue/create-issue.component';

@Component({
  standalone: true,
  imports: [MatDialogModule, CreateIssueComponent],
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
