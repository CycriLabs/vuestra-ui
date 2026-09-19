import { inject, Injector } from '@angular/core';
import { ConfirmationService } from '@eam-js/components/confirmation-dialog';
import { Dialog } from '@eam-js/components/dialog';
import { ToastService } from '@eam-js/components/toast';
import { HttpError, QueryClient } from '@eam-js/core/http';
import { createPayload } from '@eam-js/core/processes';
import { IssueDto } from '@eam-js/projects/api';
import { ISSUES_KEYS, IssuesApiService } from '@eam-js/projects/data-access';
import { truthy } from '@eam-js/utilities/rxjs';
import { CreateIssueDialog } from '../dialogs/create-issue-dialog';

export class IssuesOverviewStore {
  private readonly injector = inject(Injector);
  private readonly confirmationSvc = inject(ConfirmationService);
  private readonly dialogService = inject(Dialog);
  private readonly toastService = inject(ToastService);
  private readonly issuesApiService = inject(IssuesApiService);
  private readonly queryClient = inject(QueryClient);

  openCreateIssueDialog() {
    if (this.dialogService.openDialogs.length > 0) {
      return;
    }

    return this.dialogService.open(CreateIssueDialog, {
      injector: this.injector,
    });
  }

  openDeleteIssuesDialog(selection: IssueDto[]): boolean {
    const selectionCount = selection.length;
    if (selectionCount === 0) {
      return true;
    }

    if (this.dialogService.openDialogs.length > 0) {
      return true;
    }

    this.confirmationSvc
      .open({
        title: 'Delete Issues',
        message: `Do you want to delete ${selectionCount} issue(s)?`,
      })
      .pipe(truthy())
      .subscribe(() => this.deleteIssues(selection));
    return false;
  }

  private deleteIssues(selection: IssueDto[]) {
    this.issuesApiService
      .bulkDelete(createPayload({ issueIds: selection.map(issue => issue.id) }))
      .subscribe({
        next: () => {
          this.queryClient.invalidateQueries({ queryKey: ISSUES_KEYS.all() });
          this.toastService.success({
            title: 'Delete Issue(s)',
            message: `Deleted ${selection.length} issue(s) successfully.`,
          });
        },
        error: (err: HttpError) =>
          this.toastService.error({
            title: 'Delete Issue(s)',
            message: `Deleting issue(s) failed. ${err.message}`,
          }),
      });
  }
}
