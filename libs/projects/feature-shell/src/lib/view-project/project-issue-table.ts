import { Component, computed, inject } from '@angular/core';
import { IssuesRequestParamDto } from '@vuestra/projects/api';
import { IssueTable, issueTableState } from '@vuestra/projects/shared';
import { ViewProjectStore } from './view-project-store';

@Component({
  selector: 'project-issue-table',
  imports: [IssueTable],
  template: `
    @if (projectQuery.isSuccess()) {
      <issue-table [filter]="issueFilter()" [table]="table" />
    }
  `,
})
export class ProjectIssueTable {
  protected readonly projectQuery = inject(ViewProjectStore).projectQuery;
  protected readonly table = issueTableState();

  protected readonly issueFilter = computed<IssuesRequestParamDto>(() => ({
    project: [this.projectQuery.data()?.id || ''],
  }));
}
