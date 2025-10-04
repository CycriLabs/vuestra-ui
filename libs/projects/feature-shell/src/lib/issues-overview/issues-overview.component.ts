import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { BreadcrumbComponent } from '@eam-js/components/breadcrumb';
import { ConfirmationService } from '@eam-js/components/confirmation-dialog';
import {
  DataGridBuilderService,
  DataGridModule,
  GetRowIdParams,
  GridApi,
  GridReadyEvent,
} from '@eam-js/components/data-grid';
import { HeadingModule } from '@eam-js/components/heading';
import { PopoverModule } from '@eam-js/components/popover';
import { ToastService } from '@eam-js/components/toast';
import { HttpError } from '@eam-js/core/http';
import { IssueDto } from '@eam-js/projects/api';
import {
  IssuesApiService,
  ProjectIssuesApiService,
} from '@eam-js/projects/data-access';
import {
  IssuePriorityGridCellComponent,
  IssueTypeGridCellComponent,
} from '@eam-js/projects/ui';
import { UserAvatarGridCellComponent } from '@eam-js/users/ui';
import { defined, truthy } from '@eam-js/utilities/rxjs';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'issues-overview',
  imports: [
    MatButtonModule,
    MatDialogModule,
    MatIconModule,
    BreadcrumbComponent,
    DataGridModule,
    HeadingModule,
    PopoverModule,
  ],
  template: `
    <eamx-heading>
      <eamx-heading-title>Issues</eamx-heading-title>
      <eamx-breadcrumb />
      <eamx-heading-actions>
        <button mat-stroked-button (click)="onCreate()">
          <mat-icon>create</mat-icon> Create
        </button>
        <button
          mat-stroked-button
          [disabled]="!selectionCount"
          (click)="onDelete()"
        >
          <mat-icon>delete</mat-icon> Delete
          {{ selectionCount > 0 ? '(' + selectionCount + ')' : '' }}
        </button>
      </eamx-heading-actions>
    </eamx-heading>

    <eamx-data-grid
      rowModelType="infinite"
      [columnDefs]="columnDefs"
      [datasource]="datasource"
      [getRowId]="getRowId"
      [rowSelection]="{ mode: 'multiRow', headerCheckbox: false }"
      (gridReady)="onGridReady($event)"
      (selectionChanged)="onSelectionChanged($event)"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'd-flex flex-column' },
})
export class IssuesOverviewComponent {
  #dataGridBuilderService = inject(DataGridBuilderService<IssueDto>);
  #dialogService = inject(MatDialog);
  #confirmationSvc = inject(ConfirmationService);
  #toastService = inject(ToastService);
  #issuesApiService = inject(IssuesApiService);
  #projectIssuesApiService = inject(ProjectIssuesApiService);

  columnDefs = this.#dataGridBuilderService.model(
    {
      ...this.#dataGridBuilderService.simple('type', 'Type'),
      width: 100,
      cellRenderer: IssueTypeGridCellComponent,
    },
    this.#dataGridBuilderService.link(
      'businessId',
      'Key',
      data => `/projects/${data.project?.slug}/issues/${data.businessId}`
    ),
    this.#dataGridBuilderService.link(
      'title',
      'Title',
      data => `/projects/${data.project?.slug}/issues/${data.businessId}`
    ),
    {
      ...this.#dataGridBuilderService.simple('priority', 'Priority'),
      cellRenderer: IssuePriorityGridCellComponent,
    },
    this.#dataGridBuilderService.date('created', 'Created'),
    this.#dataGridBuilderService.date('updated', 'Updated'),
    this.#dataGridBuilderService.date('startDate', 'Start Date'),
    this.#dataGridBuilderService.date('dueDate', 'Due Date'),
    {
      ...this.#dataGridBuilderService.simple('creator', 'Creator'),
      cellRenderer: UserAvatarGridCellComponent,
    },
    {
      ...this.#dataGridBuilderService.simple('assignee', 'Assignee'),
      cellRenderer: UserAvatarGridCellComponent,
    },
    {
      ...this.#dataGridBuilderService.link(
        'project',
        'Project',
        data => `/projects/${data.project?.slug}`
      ),
      valueGetter: 'data?.project?.title',
    }
  );
  datasource = this.#dataGridBuilderService.createDatasource(params =>
    this.#issuesApiService.read({
      ...params,
      join: [{ field: 'creator' }, { field: 'assignee' }, { field: 'project' }],
    })
  );
  getRowId = (params: GetRowIdParams) => params.data.businessId;

  private selection: IssueDto[] = [];
  private gridApi?: GridApi = undefined;

  onDelete() {
    this.#confirmationSvc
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
        this.#projectIssuesApiService.delete(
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
          this.#toastService.success({
            title: 'Delete Issue(s)',
            message: `Deleted ${this.selectionCount} issue(s) successfully.`,
          });
        },
        error: (err: HttpError) =>
          this.#toastService.error({
            title: 'Delete Issue(s)',
            message: `Deleting issue(s) failed. ${err.message}`,
          }),
      });
    }
  }

  async onCreate() {
    const module = await import('@eam-js/projects/shared');
    this.#dialogService
      .open(module.CreateIssueDialogComponent)
      .afterClosed()
      .pipe(defined())
      .subscribe({
        next: (result: IssueDto) => {
          this.#toastService.success({
            title: 'Issue Created',
            message: `The issue '${result.title}' was created successfully.`,
          });

          if (this.gridApi) {
            this.gridApi.purgeInfiniteCache();
          }
        },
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
