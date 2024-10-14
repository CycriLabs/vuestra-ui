import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { CollectionSelectComponent } from '@eam-js/components/collection-select';
import { LoadingButtonModule } from '@eam-js/components/loading-button';
import { SelectComponent } from '@eam-js/components/select';
import { TextEditorModule } from '@eam-js/components/text-editor';
import { CreateIssueComponent } from './create-issue.component';

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatDividerModule,
    MatFormFieldModule,
    MatInputModule,
    CollectionSelectComponent,
    LoadingButtonModule,
    SelectComponent,
    TextEditorModule,
  ],
  exports: [CreateIssueComponent],
  declarations: [CreateIssueComponent],
})
export class CreateIssueModule {}
