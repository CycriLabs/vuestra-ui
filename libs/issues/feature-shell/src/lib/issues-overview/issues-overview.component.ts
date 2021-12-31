import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ColDef, DataGridBuilderService } from '@eam-js/components/data-grid';
import { IssueDto } from '@eam-js/issues/api';
import { IssuesApiService } from '@eam-js/issues/data-access';

@Component({
  selector: 'issues-overview',
  templateUrl: 'issues-overview.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IssuesOverviewComponent {
  columnDefs: ColDef[] = this.dataGridBuilderService.model(
    this.dataGridBuilderService.numeric('id', 'ID'),
    this.dataGridBuilderService.simple('title', 'Title')
  );
  datasource = this.dataGridBuilderService.createDatasource(params =>
    this.issuesApiService.read(params)
  );

  constructor(
    private readonly dataGridBuilderService: DataGridBuilderService<IssueDto>,
    private readonly issuesApiService: IssuesApiService
  ) {}
}
