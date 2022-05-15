import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ConfirmationService } from '@eam-js/components/confirmation-dialog';
import { IssueDto } from '@eam-js/issues/api';
import { truthy } from '@eam-js/utilities/rxjs';
import { ViewIssueStore } from './view-issue.store';

@Component({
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
