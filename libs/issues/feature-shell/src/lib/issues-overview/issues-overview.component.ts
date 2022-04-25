import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HttpError } from '@eam-js/common/http';
import {
  DataGridBuilderService,
  GetRowIdParams,
  GridApi,
  GridReadyEvent,
} from '@eam-js/components/data-grid';
import { ToastService } from '@eam-js/components/toast';
import { IssueDto } from '@eam-js/issues/api';
import { IssuesApiService } from '@eam-js/issues/data-access';

@Component({
  selector: 'issues-overview',
  templateUrl: 'issues-overview.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'd-flex flex-column' },
})
export class IssuesOverviewComponent {
  columnDefs = this.dataGridBuilderService.model(
    this.dataGridBuilderService.link(
      'title',
      'Title',
      data => `/issues/${data.id}`
    ),
    this.dataGridBuilderService.date('createdAt', 'Created'),
    this.dataGridBuilderService.date('updatedAt', 'Updated'),
    {
      ...this.dataGridBuilderService.simple('creator', 'Creator'),
      valueGetter: 'data?.creator?.name',
    },
    {
      ...this.dataGridBuilderService.link(
        'project',
        'Project',
        data => `/projects/${data.project?.id}`
      ),
      valueGetter: 'data?.project?.name',
    },
    this.dataGridBuilderService.numeric('id', 'ID')
  );
  datasource = this.dataGridBuilderService.createDatasource(params =>
    this.issuesApiService.read({
      ...params,
      join: [{ field: 'creator' }, { field: 'project' }],
    })
  );
  getRowId = (params: GetRowIdParams) => params.data.id;

  private selection: IssueDto[] = [];
  private gridApi?: GridApi = undefined;

  constructor(
    private readonly dataGridBuilderService: DataGridBuilderService<IssueDto>,
    private readonly issuesApiService: IssuesApiService,
    private readonly toastService: ToastService
  ) {}

  onDelete() {
    if (this.selectionCount > 0) {
      const issue = this.selection[0];
      this.issuesApiService.delete(issue.id).subscribe({
        next: () => {
          if (this.gridApi) {
            this.gridApi.purgeInfiniteCache();
          }
          this.toastService.success({
            title: 'Delete Issue',
            message: `Deleted issue '${issue.title}' successfully.`,
          });
        },
        error: (err: HttpError) =>
          this.toastService.error({
            title: 'Delete Issue',
            message: `Deleting issue '${issue.title}' failed. ${err.message}`,
          }),
      });
    }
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
