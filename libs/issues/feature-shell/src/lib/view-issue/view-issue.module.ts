import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { RouterModule } from '@angular/router';
import { AttributeListModule } from '@eam-js/components/attribute-list';
import { BreadcrumbModule } from '@eam-js/components/breadcrumb';
import { ConfirmationDialogModule } from '@eam-js/components/confirmation-dialog';
import { DateTimeDisplayModule } from '@eam-js/components/date-time-display';
import { HeadingModule } from '@eam-js/components/heading';
import { SkeletonModule } from '@eam-js/components/skeleton';
import { ToastModule } from '@eam-js/components/toast';
import { ReactiveComponentModule } from '@ngrx/component';
import { IssueDetailsModule } from './issue-details/issue-details.module';
import { ViewIssueComponent } from './view-issue.component';

@NgModule({
  imports: [
    CommonModule,
    ReactiveComponentModule,
    RouterModule,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    AttributeListModule,
    BreadcrumbModule,
    ConfirmationDialogModule,
    DateTimeDisplayModule,
    HeadingModule,
    SkeletonModule,
    ToastModule,
    IssueDetailsModule
  ],
  declarations: [ViewIssueComponent],
  exports: [ViewIssueComponent],
})
export class ViewIssueModule {}
