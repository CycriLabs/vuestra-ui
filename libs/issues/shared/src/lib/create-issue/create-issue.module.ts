import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { TextEditorModule } from '@eam-js/components/text-editor';
import { IssuesDataAccessModule } from '@eam-js/issues/data-access';
import { CreateIssueComponent } from './create-issue.component';

@NgModule({
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    TextEditorModule,
    IssuesDataAccessModule,
  ],
  exports: [CreateIssueComponent],
  declarations: [CreateIssueComponent],
})
export class CreateIssueModule {
  static getComponent(): typeof CreateIssueComponent {
    return CreateIssueComponent;
  }
}
