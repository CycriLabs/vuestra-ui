import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { RouterModule } from '@angular/router';
import {
  AttributeComponent,
  AttributeListComponent,
} from '@eam-js/components/attribute-list';
import { BreadcrumbComponent } from '@eam-js/components/breadcrumb';
import {
  ConfirmationDialogComponent,
  ConfirmationService,
} from '@eam-js/components/confirmation-dialog';
import { DateTimeDisplayComponent } from '@eam-js/components/date-time-display';
import { HeadingModule } from '@eam-js/components/heading';
import { SkeletonDirective } from '@eam-js/components/skeleton';
import { ToastModule } from '@eam-js/components/toast';
import { IssueDto } from '@eam-js/projects/api';
import { truthy } from '@eam-js/utilities/rxjs';
import { LetDirective } from '@ngrx/component';
import { IssueActivityComponent } from './issue-activity/issue-activity.component';
import { IssueDetailsComponent } from './issue-details/issue-details.component';
import { ViewIssueStore } from './view-issue.store';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    LetDirective,
    RouterModule,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    AttributeComponent,
    AttributeListComponent,
    BreadcrumbComponent,
    ConfirmationDialogComponent,
    DateTimeDisplayComponent,
    HeadingModule,
    SkeletonDirective,
    ToastModule,
    IssueActivityComponent,
    IssueDetailsComponent,
  ],
  selector: 'view-issue',
  templateUrl: 'view-issue.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ViewIssueStore],
})
export class ViewIssueComponent {
  issue$ = this.store.issue$;
  loading$ = this.store.loading$;

  constructor(
    private readonly store: ViewIssueStore,
    private readonly confirmationSvc: ConfirmationService
  ) {}

  onDelete(issue: IssueDto | null) {
    if (!issue) {
      return;
    }

    this.confirmationSvc
      .open({
        title: 'Delete Issue',
        message: `Are you sure you want to delete the issue '${issue.title}'?`,
      })
      .pipe(truthy())
      .subscribe(() => this.store.delete$());
  }
}
