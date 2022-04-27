import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { RouterModule } from '@angular/router';
import { AutofocusModule } from '@eam-js/components/autofocus';
import { BreadcrumbModule } from '@eam-js/components/breadcrumb';
import { HeadingModule } from '@eam-js/components/heading';
import { LoadingButtonModule } from '@eam-js/components/loading-button';
import { NotificationModule } from '@eam-js/components/notification';
import { TextEditorModule } from '@eam-js/components/text-editor';
import { ToastModule } from '@eam-js/components/toast';
import { CreateProjectComponent } from './create-project.component';

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatAutocompleteModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    AutofocusModule,
    BreadcrumbModule,
    HeadingModule,
    LoadingButtonModule,
    NotificationModule,
    TextEditorModule,
    ToastModule,
  ],
  declarations: [CreateProjectComponent],
})
export class CreateProjectModule {}
