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
    this.dataGridBuilderService.numeric('id', 'ID')
  );
  datasource = this.dataGridBuilderService.createDatasource(params =>
    this.issuesApiService.read(params)
  );

  constructor(
    private readonly dataGridBuilderService: DataGridBuilderService<IssueDto>,
    private readonly issuesApiService: IssuesApiService
  ) {}
}
