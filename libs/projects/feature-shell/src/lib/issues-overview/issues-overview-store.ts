import { inject, Injector } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmationService } from '@eam-js/components/confirmation-dialog';
import { ToastService } from '@eam-js/components/toast';
import { HttpError } from '@eam-js/core/http';
import { createPayload } from '@eam-js/core/processes';
import { IssueDto } from '@eam-js/projects/api';
import { IssuesApiService } from '@eam-js/projects/data-access';
import { truthy } from '@eam-js/utilities/rxjs';
import { CreateIssueDialog } from '../dialogs/create-issue-dialog';

export class IssuesOverviewStore {
  private readonly injector = inject(Injector);
  private readonly confirmationSvc = inject(ConfirmationService);
  private readonly dialogService = inject(MatDialog);
  private readonly toastService = inject(ToastService);
  private readonly issuesApiService = inject(IssuesApiService);

  openCreateIssueDialog() {
    if (this.dialogService.openDialogs.length > 0) {
      return;
    }

    return this.dialogService.open<CreateIssueDialog>(CreateIssueDialog, {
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
          // TODO: Refresh data grid
          // if (this.gridApi) {
          //   this.gridApi.purgeInfiniteCache();
          //   this.gridApi.deselectAll();
          // }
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
