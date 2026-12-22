import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CardImports } from '@vuestra/components/card';
import { ApiErrorBox } from '@vuestra/components/notification';
import { SkeletonDirective } from '@vuestra/components/skeleton';
import {
  CellDef,
  DataTable,
  TableColumn,
  templateColumn,
} from '@vuestra/components/table';
import { TranslocoDirective } from '@vuestra/core/i18n';
import {
  DateFormatOptions,
  TimeAgoPipe,
  TranslocoDatePipe,
} from '@vuestra/core/l10n';
import { PersonAvatarLazy } from '@vuestra/persons/shared';
import { IssueDto } from '@vuestra/projects/api';
import {
  IssueKey,
  UnassignedAvatar,
  WorkflowStateLabel,
} from '@vuestra/projects/ui';
import { ViewProjectStore } from './view-project-store';

const I18N = 'projects.secViewProject';

const RECENT_COLUMNS: TableColumn<IssueDto>[] = [
  templateColumn('key', `${I18N}.key`, { width: '8rem' }),
  templateColumn('title', `${I18N}.title`),
  templateColumn('state', `${I18N}.state`),
  templateColumn('assignee', `${I18N}.assignee`),
  templateColumn('updated', `${I18N}.updated`),
];

/** The five most recently updated issues of the project, as a table. */
@Component({
  selector: 'project-recent-issues',
  imports: [
    RouterLink,
    TranslocoDirective,
    ApiErrorBox,
    CardImports,
    CellDef,
    DataTable,
    TimeAgoPipe,
    TranslocoDatePipe,
    PersonAvatarLazy,
    SkeletonDirective,
    IssueKey,
    UnassignedAvatar,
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
        } @else if (issuesQuery.isLoading()) {
          <vx-card-content>
            <div
              *vxSkeleton="true; repeat: 5; className: 'mb-2'; height: '32px'"
            ></div>
          </vx-card-content>
        } @else if (recentIssues().length === 0) {
          <vx-card-content class="text-muted-foreground text-sm">
            {{ t('noIssuesDescription') }}
          </vx-card-content>
        } @else {
          <vx-data-table
            [columns]="columns"
            [data]="recentIssues()"
            [paginate]="false"
            [rowId]="rowId"
          >
            <ng-template let-issue vxCellDef="key">
              <issue-key [issue]="issue" />
            </ng-template>
            <ng-template let-issue vxCellDef="title">
              <a
                class="text-foreground font-medium hover:underline"
                [routerLink]="issueLink(issue)"
              >
                {{ issue.title }}
              </a>
            </ng-template>
            <ng-template let-issue vxCellDef="state">
              <workflow-state-label [state]="issue.workflowState" />
            </ng-template>
            <ng-template let-issue vxCellDef="assignee">
              @if (issue.assignee) {
                <person-avatar-lazy [personId]="issue.assignee" />
              } @else {
                <unassigned-avatar />
              }
            </ng-template>
            <ng-template let-issue vxCellDef="updated">
              <span
                class="text-muted-foreground whitespace-nowrap"
                [title]="issue.updated | translocoDate: dateTimeOptions"
              >
                {{ issue.updated | timeAgo }}
              </span>
            </ng-template>
          </vx-data-table>
        }
      </vx-card>
    </ng-container>
  `,
})
export class ProjectRecentIssues {
  protected readonly issuesQuery = inject(ViewProjectStore).issuesQuery;
  protected readonly columns = RECENT_COLUMNS;
  protected readonly dateTimeOptions: DateFormatOptions = {
    dateStyle: 'medium',
    timeStyle: 'short',
  };
  protected readonly rowId = (issue: IssueDto) => issue.businessId;

  protected readonly recentIssues = computed(
    () => this.issuesQuery.data()?.data ?? []
  );

  protected issueLink(issue: IssueDto): unknown[] {
    return ['/projects', issue.project?.slug, 'issues', issue.businessId];
  }
}
