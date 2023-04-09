import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { HttpError } from '@eam-js/common/http';
import { BreadcrumbModule } from '@eam-js/components/breadcrumb';
import {
  ConfirmationDialogModule,
  ConfirmationService,
} from '@eam-js/components/confirmation-dialog';
import {
  DataGridBuilderService,
  DataGridModule,
  GetRowIdParams,
  GridApi,
  GridReadyEvent,
} from '@eam-js/components/data-grid';
import { HeadingModule } from '@eam-js/components/heading';
import { PopoverModule } from '@eam-js/components/popover';
import { ToastModule, ToastService } from '@eam-js/components/toast';
import { IssueDto } from '@eam-js/issues/api';
import { IssuesApiService } from '@eam-js/issues/data-access';
import { ProjectIssuesApiService } from '@eam-js/projects/data-access';
import { UserAvatarGridCellComponent } from '@eam-js/users/ui';
import { defined, truthy } from '@eam-js/utilities/rxjs';
import { forkJoin } from 'rxjs';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatDialogModule,
    MatIconModule,
    BreadcrumbModule,
    ConfirmationDialogModule,
    DataGridModule,
    HeadingModule,
    PopoverModule,
    ToastModule,
  ],
  selector: 'issues-overview',
  templateUrl: 'issues-overview.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'd-flex flex-column' },
})
export class IssuesOverviewComponent {
  columnDefs = this.dataGridBuilderService.model(
    this.dataGridBuilderService.link(
      'businessId',
      'Key',
      data => `/projects/${data.project?.slug}/issues/${data.businessId}`
    ),
    this.dataGridBuilderService.link(
      'title',
      'Title',
      data => `/projects/${data.project?.slug}/issues/${data.businessId}`
    ),
    this.dataGridBuilderService.simple('priority', 'Priority'),
    this.dataGridBuilderService.date('created', 'Created'),
    this.dataGridBuilderService.date('updated', 'Updated'),
    this.dataGridBuilderService.date('startDate', 'Start Date'),
    this.dataGridBuilderService.date('dueDate', 'Due Date'),
    {
      ...this.dataGridBuilderService.simple('creator', 'Creator'),
      cellRenderer: UserAvatarGridCellComponent,
    },
    {
      ...this.dataGridBuilderService.simple('assignee', 'Assignee'),
      cellRenderer: UserAvatarGridCellComponent,
    },
    {
      ...this.dataGridBuilderService.link(
        'project',
        'Project',
        data => `/projects/${data.project?.slug}`
      ),
      valueGetter: 'data?.project?.title',
    }
  );
  datasource = this.dataGridBuilderService.createDatasource(params =>
    this.issuesApiService.read({
      ...params,
      join: [{ field: 'creator' }, { field: 'assignee' }, { field: 'project' }],
    })
  );
  getRowId = (params: GetRowIdParams) => params.data.id;

  private selection: IssueDto[] = [];
  private gridApi?: GridApi = undefined;

  constructor(
    private readonly dialogService: MatDialog,
    private readonly confirmationSvc: ConfirmationService,
    private readonly dataGridBuilderService: DataGridBuilderService<IssueDto>,
    private readonly toastService: ToastService,
    private readonly issuesApiService: IssuesApiService,
    private readonly projectIssuesApiService: ProjectIssuesApiService
  ) {}

  onDelete() {
    this.confirmationSvc
      .open({
        title: 'Delete Issues',
        message: `Do you want to delete ${this.selectionCount} issue(s)?`,
      })
      .pipe(truthy())
      .subscribe(() => this.deleteIssues());
  }

  private deleteIssues() {
    if (this.selectionCount > 0) {
      const requests = this.selection.map(issue =>
        this.projectIssuesApiService.delete(
          issue.project.slug,
          issue.businessId
        )
      );
      forkJoin(requests).subscribe({
        next: () => {
          if (this.gridApi) {
            this.gridApi.purgeInfiniteCache();
            this.gridApi.deselectAll();
          }
          this.toastService.success({
            title: 'Delete Issue(s)',
            message: `Deleted ${this.selectionCount} issue(s) successfully.`,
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

  async onCreate() {
    const module = await import('@eam-js/issues/shared');
    this.dialogService
      .open(module.CreateIssueDialogModule.getComponent())
      .afterClosed()
      .pipe(defined())
      .subscribe({
        next: (result: IssueDto) =>
          this.toastService.success({
            title: 'Issue Created',
            message: `The issue '${result.title}' was created successfully.`,
          }),
      });
  }

  onGridReady($event: GridReadyEvent) {
    this.gridApi = $event.api;
  }

  onSelectionChanged($event: IssueDto[]) {
    this.selection = $event;
  }

  get selectionCount() {
    return this.selection.length;
  }
}
