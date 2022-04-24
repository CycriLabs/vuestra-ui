import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DataGridBuilderService } from '@eam-js/components/data-grid';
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

  constructor(
    private readonly dataGridBuilderService: DataGridBuilderService<IssueDto>,
    private readonly issuesApiService: IssuesApiService
  ) {}
}
