import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { RouterModule } from '@angular/router';
import { BreadcrumbModule } from '@eam-js/components/breadcrumb';
import { HeadingModule } from '@eam-js/components/heading';
import { ToastModule } from '@eam-js/components/toast';
import { ProjectListModule } from '@eam-js/projects/ui';
import { ProjectOverviewComponent } from './project-overview.component';
import { ProjectSearchModule } from './project-search/project-search.module';

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    MatButtonModule,
    MatCardModule,
    MatDialogModule,
    MatIconModule,
    BreadcrumbModule,
    HeadingModule,
    ToastModule,
    ProjectSearchModule,
    ProjectListModule,
  ],
  declarations: [ProjectOverviewComponent],
  exports: [ProjectOverviewComponent],
})
export class ProjectOverviewModule {}
