import { NgModule } from '@angular/core';
import { MatDialogModule } from '@angular/material/dialog';
import { CreateIssueModule } from '../create-issue/create-issue.module';
import { CreateIssueDialogComponent } from './create-issue-dialog.component';

@NgModule({
  imports: [MatDialogModule, CreateIssueModule],
  exports: [CreateIssueDialogComponent],
  declarations: [CreateIssueDialogComponent],
})
export class CreateIssueDialogModule {
  static getComponent(): typeof CreateIssueDialogComponent {
    return CreateIssueDialogComponent;
  }
}
