import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  ColDef,
  DataGridBuilderService,
  IDatasource,
  IGetRowsParams,
} from '@eam-js/components/data-grid';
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
  datasource: IDatasource = {
    rowCount: undefined,

    getRows: (params: IGetRowsParams) => {
      this.issuesApiService
        .read({
          limit: String(params.endRow - params.startRow),
          offset: String(params.startRow),
        })
        .subscribe(result => {
          console.log(result);
          params.successCallback((result as any).data, (result as any).total);
        });
    },
  };

  constructor(
    private readonly dataGridBuilderService: DataGridBuilderService<IssueDto>,
    private readonly issuesApiService: IssuesApiService
  ) {}
}
