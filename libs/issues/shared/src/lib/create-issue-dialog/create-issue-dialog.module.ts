import { NgModule } from '@angular/core';
import { MatDialogModule } from '@angular/material/dialog';
import { IssuesDataAccessModule } from '@eam-js/issues/data-access';
import { CreateIssueModule } from '../create-issue/create-issue.module';
import { CreateIssueDialogComponent } from './create-issue-dialog.component';

@NgModule({
  imports: [MatDialogModule, IssuesDataAccessModule, CreateIssueModule],
  exports: [CreateIssueDialogComponent],
  declarations: [CreateIssueDialogComponent],
})
export class CreateIssueDialogModule {
  static getComponent(): typeof CreateIssueDialogComponent {
    return CreateIssueDialogComponent;
  }
}
