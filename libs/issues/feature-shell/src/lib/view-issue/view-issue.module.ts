import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { BreadcrumbModule } from '@eam-js/components/breadcrumb';
import { HeadingModule } from '@eam-js/components/heading';
import { SkeletonModule } from '@eam-js/components/skeleton';
import { ReactiveComponentModule } from '@ngrx/component';
import { ViewIssueComponent } from './view-issue.component';

@NgModule({
  imports: [
    CommonModule,
    ReactiveComponentModule,
    MatCardModule,
    BreadcrumbModule,
    HeadingModule,
    SkeletonModule,
  ],
  declarations: [ViewIssueComponent],
  exports: [ViewIssueComponent],
})
export class ViewIssueModule {}
