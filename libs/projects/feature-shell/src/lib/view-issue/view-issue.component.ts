import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { RouterModule } from '@angular/router';
import {
  AttributeComponent,
  AttributeListComponent,
} from '@eam-js/components/attribute-list';
import { BreadcrumbComponent } from '@eam-js/components/breadcrumb';
import { ConfirmationService } from '@eam-js/components/confirmation-dialog';
import { DateTimeDisplayComponent } from '@eam-js/components/date-time-display';
import { HeadingModule } from '@eam-js/components/heading';
import { SkeletonDirective } from '@eam-js/components/skeleton';
import { IssueDto } from '@eam-js/projects/api';
import { truthy } from '@eam-js/utilities/rxjs';
import { IssueActivityComponent } from './issue-activity/issue-activity.component';
import { IssueDetailsComponent } from './issue-details/issue-details.component';
import { ViewIssueStore } from './view-issue.store';
import { NotificationComponent } from '../../../../../components/src/lib/notification/notification.component';

@Component({
  imports: [
    RouterModule,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    AttributeComponent,
    AttributeListComponent,
    BreadcrumbComponent,
    DateTimeDisplayComponent,
    HeadingModule,
    SkeletonDirective,
    IssueActivityComponent,
    IssueDetailsComponent,
    NotificationComponent,
  ],
  selector: 'view-issue',
  templateUrl: 'view-issue.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ViewIssueStore],
})
export class ViewIssueComponent {
  private readonly store = inject(ViewIssueStore);
  private readonly confirmationSvc = inject(ConfirmationService);

  issue = this.store.issue;

  onDelete(issue: IssueDto | null | undefined): void {
    if (!issue) {
      return;
    }

    this.confirmationSvc
      .open({
        title: 'Delete Issue',
        message: `Are you sure you want to delete the issue '${issue.title}'?`,
      })
      .pipe(truthy())
      .subscribe(() => this.store.deleteMutation.mutate());
  }
}
