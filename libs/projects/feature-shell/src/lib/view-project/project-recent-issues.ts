import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CardImports } from '@vuestra/components/card';
import { ApiErrorBox } from '@vuestra/components/notification';
import { TableImports } from '@vuestra/components/table';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { IssueDto } from '@vuestra/projects/api';
import { PersonAvatarById } from '@vuestra/projects/shared';
import {
  IssueKey,
  RelativeDate,
  WorkflowStateLabel,
} from '@vuestra/projects/ui';
import { ViewProjectStore } from './view-project-store';

const RECENT_COLUMNS = ['key', 'title', 'state', 'assignee', 'updated'];

/** The five most recently updated issues of the project, as a table. */
@Component({
  selector: 'project-recent-issues',
  imports: [
    RouterLink,
    TranslocoDirective,
    ApiErrorBox,
    CardImports,
    TableImports,
    IssueKey,
    PersonAvatarById,
    RelativeDate,
    WorkflowStateLabel,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secViewProject'">
      <vx-card>
        <vx-card-header>
          <vx-card-title>{{ t('recentlyUpdated') }}</vx-card-title>
          <a
            class="text-primary text-sm hover:underline"
            routerLink="../issues"
          >
            {{ t('allIssues') }}
          </a>
        </vx-card-header>
        @if (issuesQuery.isError()) {
          <vx-card-content>
            <vx-api-error-box [query]="issuesQuery" />
          </vx-card-content>
        } @else if (recentIssues().length === 0) {
          <vx-card-content class="text-muted-foreground text-sm">
            {{ t('noIssuesDescription') }}
          </vx-card-content>
        } @else {
          <div class="overflow-x-auto">
            <table cdk-table [dataSource]="recentIssues()">
              <ng-container cdkColumnDef="key">
                <th *cdkHeaderCellDef cdk-header-cell>{{ t('key') }}</th>
                <td *cdkCellDef="let issue" cdk-cell>
                  <issue-key [issue]="issue" />
                </td>
              </ng-container>
              <ng-container cdkColumnDef="title">
                <th *cdkHeaderCellDef cdk-header-cell>
                  {{ t('title') }}
                </th>
                <td *cdkCellDef="let issue" cdk-cell>
                  <a
                    class="text-foreground font-medium hover:underline"
                    [routerLink]="issueLink(issue)"
                  >
                    {{ issue.title }}
                  </a>
                </td>
              </ng-container>
              <ng-container cdkColumnDef="state">
                <th *cdkHeaderCellDef cdk-header-cell>
                  {{ t('state') }}
                </th>
                <td *cdkCellDef="let issue" cdk-cell>
                  <workflow-state-label [state]="issue.workflowState" />
                </td>
              </ng-container>
              <ng-container cdkColumnDef="assignee">
                <th *cdkHeaderCellDef cdk-header-cell>
                  {{ t('assignee') }}
                </th>
                <td *cdkCellDef="let issue" cdk-cell>
                  <person-avatar-by-id [personId]="issue.assignee" />
                </td>
              </ng-container>
              <ng-container cdkColumnDef="updated">
                <th *cdkHeaderCellDef cdk-header-cell>
                  {{ t('updated') }}
                </th>
                <td *cdkCellDef="let issue" cdk-cell>
                  <relative-date
                    class="text-muted-foreground"
                    [date]="issue.updated"
                  />
                </td>
              </ng-container>
              <tr *cdkHeaderRowDef="recentColumns" cdk-header-row></tr>
              <tr *cdkRowDef="let issue; columns: recentColumns" cdk-row></tr>
            </table>
          </div>
        }
      </vx-card>
    </ng-container>
  `,
})
export class ProjectRecentIssues {
  protected readonly issuesQuery = inject(ViewProjectStore).issuesQuery;
  protected readonly recentColumns = RECENT_COLUMNS;

  protected readonly recentIssues = computed(
    () => this.issuesQuery.data()?.data ?? []
  );

  protected issueLink(issue: IssueDto): unknown[] {
    return ['/projects', issue.project?.slug, 'issues', issue.businessId];
  }
}
