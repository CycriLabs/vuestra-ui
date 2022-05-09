import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { RouterModule } from '@angular/router';
import { BreadcrumbModule } from '@eam-js/components/breadcrumb';
import { ConfirmationDialogModule } from '@eam-js/components/confirmation-dialog';
import { HeadingModule } from '@eam-js/components/heading';
import { SkeletonModule } from '@eam-js/components/skeleton';
import { ToastModule } from '@eam-js/components/toast';
import {
  ProjectDescriptionModule,
  ProjectDetailsModule,
} from '@eam-js/projects/ui';
import { ReactiveComponentModule } from '@ngrx/component';
import { ViewProjectComponent } from './view-project.component';

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    ReactiveComponentModule,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    BreadcrumbModule,
    ConfirmationDialogModule,
    HeadingModule,
    SkeletonModule,
    ToastModule,
    ProjectDescriptionModule,
    ProjectDetailsModule,
  ],
  declarations: [ViewProjectComponent],
})
export class ViewProjectModule {}
