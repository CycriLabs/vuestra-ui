import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  output,
} from '@angular/core';
import {
  DataGridBuilderService,
  DataGridComponent,
  GetRowIdParams,
  GridReadyEvent,
} from '@eam-js/components/data-grid';
import { PersonAvatarGridCell } from '@eam-js/persons/shared';
import { IssueDto, IssuesRequestParamDto } from '@eam-js/projects/api';
import { IssuesApiService } from '@eam-js/projects/data-access';
import { IssuePriorityGridCell, IssueTypeGridCell } from '@eam-js/projects/ui';

@Component({
  selector: 'issue-table',
  imports: [DataGridComponent],
  template: `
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
  host: {
    class: 'flex flex-col h-full',
  },
})
export class IssueTable {
  readonly filter = input<IssuesRequestParamDto>();

  readonly gridReady = output<GridReadyEvent>();
  readonly selectionChange = output<IssueDto[]>();

  private readonly issuesApiService = inject(IssuesApiService);
  private readonly dataGridBuilderService = inject<
    DataGridBuilderService<IssueDto>
  >(DataGridBuilderService);

  protected readonly columnDefs = this.dataGridBuilderService.model(
    {
      ...this.dataGridBuilderService.simple(
        'type',
        'projects.secIssuesOverview.type'
      ),
      width: 100,
      cellRenderer: IssueTypeGridCell,
    },
    this.dataGridBuilderService.link(
      'businessId',
      'projects.secIssuesOverview.key',
      data => `/projects/${data.project?.slug}/issues/${data.businessId}`
    ),
    this.dataGridBuilderService.link(
      'title',
      'projects.secIssuesOverview.title',
      data => `/projects/${data.project?.slug}/issues/${data.businessId}`
    ),
    {
      ...this.dataGridBuilderService.simple(
        'workflowState',
        'projects.secIssuesOverview.state'
      ),
      valueGetter: 'data?.workflowState?.name',
    },
    {
      ...this.dataGridBuilderService.simple(
        'priority',
        'projects.secIssuesOverview.priority'
      ),
      cellRenderer: IssuePriorityGridCell,
    },
    this.dataGridBuilderService.date(
      'created',
      'projects.secIssuesOverview.created'
    ),
    this.dataGridBuilderService.date(
      'updated',
      'projects.secIssuesOverview.updated'
    ),
    this.dataGridBuilderService.date(
      'startDate',
      'projects.secIssuesOverview.startDate'
    ),
    this.dataGridBuilderService.date(
      'dueDate',
      'projects.secIssuesOverview.dueDate'
    ),
    {
      ...this.dataGridBuilderService.simple(
        'creator',
        'projects.secIssuesOverview.creator'
      ),
      cellRenderer: PersonAvatarGridCell,
    },
    {
      ...this.dataGridBuilderService.simple(
        'assignee',
        'projects.secIssuesOverview.assignee'
      ),
      cellRenderer: PersonAvatarGridCell,
    },
    {
      ...this.dataGridBuilderService.link(
        'project',
        'projects.secIssuesOverview.project',
        data => `/projects/${data.project?.slug}`
      ),
      valueGetter: 'data?.project?.title',
    }
  );
  protected readonly datasource = this.dataGridBuilderService.createDatasource(
    params =>
      this.issuesApiService.read({
        ...params,
        ...(this.filter() || {}),
      })
  );
  protected readonly getRowId = (params: GetRowIdParams) =>
    params.data.businessId;

  protected onGridReady($event: GridReadyEvent) {
    this.gridReady.emit($event);
  }

  protected onSelectionChanged($event: IssueDto[]) {
    this.selectionChange.emit($event);
  }
}
