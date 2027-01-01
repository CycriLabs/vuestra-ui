import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '@vuestra/components/button';
import { ApiErrorBox } from '@vuestra/components/notification';
import { SkeletonDirective } from '@vuestra/components/skeleton';
import {
  CellDef,
  DataTable,
  TableColumn,
  templateColumn,
} from '@vuestra/components/table';
import { injectQuery } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { Widget, WidgetConfig } from '@vuestra/dashboard/widgets';
import { IssueDto, IssuesRequestParamDto } from '@vuestra/projects/api';
import { ISSUES_KEYS, IssuesApiService } from '@vuestra/projects/data-access';
import {
  IssueKey,
  IssuePriorityLabel,
  WorkflowStateLabel,
} from '@vuestra/projects/ui';
import { UsersRepository } from '@vuestra/users/data-access';
import { lastValueFrom } from 'rxjs';
import { provideProjectsWidgetsI18nScope } from '../i18n';

const I18N = 'projectsWidgets.assignedIssues';
const MAX_ISSUES = 20;

const COLUMNS: TableColumn<IssueDto>[] = [
  templateColumn('key', `${I18N}.key`, { width: '7rem' }),
  templateColumn('title', `${I18N}.issueTitle`),
  templateColumn('state', `${I18N}.state`),
  templateColumn('priority', `${I18N}.priority`),
];

/** The open issues of the current person in all projects they may read. */
@Component({
  selector: 'assigned-issues',
  imports: [
    RouterLink,
    TranslocoDirective,
    ApiErrorBox,
    Button,
    CellDef,
    DataTable,
    SkeletonDirective,
    IssueKey,
    IssuePriorityLabel,
    WorkflowStateLabel,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projectsWidgets.assignedIssues'">
      @if (noPerson()) {
        <p class="text-muted-foreground p-4 text-sm">{{ t('noPerson') }}</p>
      } @else if (failedQuery(); as query) {
        <div class="flex flex-col items-start gap-3 overflow-auto p-4">
          <vx-api-error-box class="w-full" [query]="query" />
          <button
            size="sm"
            variant="outline"
            vxButton
            (click)="query.refetch()"
          >
            {{ t('retry') }}
          </button>
        </div>
      } @else if (issuesQuery.data(); as result) {
        @if (result.data.length === 0) {
          <p class="text-muted-foreground flex-1 p-4 text-sm">
            {{ t('empty') }}
          </p>
        } @else {
          <vx-data-table
            class="min-h-0 flex-1"
            [columns]="columns"
            [data]="result.data"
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
            <ng-template let-issue vxCellDef="priority">
              <issue-priority-label [priority]="issue.priority" />
            </ng-template>
          </vx-data-table>
        }
        <div
          class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t px-4 py-2 text-sm"
        >
          <span class="text-muted-foreground">
            {{ t(countKey(), { shown: result.data.length, count: total() }) }}
          </span>
          <a
            class="text-primary hover:underline"
            routerLink="/projects/issues"
            [queryParams]="{ assignee: personId() }"
          >
            {{ t('all') }}
          </a>
        </div>
      } @else {
        <div class="overflow-hidden p-4">
          <div
            *vxSkeleton="true; repeat: 5; className: 'mb-2'; height: '32px'"
          ></div>
        </div>
      }
    </ng-container>
  `,
  providers: [provideProjectsWidgetsI18nScope()],
  host: { class: 'flex h-full flex-col' },
})
export class AssignedIssues implements Widget {
  /** Part of the contract; this widget has no settings. */
  readonly config = input<WidgetConfig>({});

  private readonly usersRepository = inject(UsersRepository);
  private readonly issuesApiService = inject(IssuesApiService);

  protected readonly columns = COLUMNS;
  protected readonly rowId = (issue: IssueDto) => issue.id;

  /** The person, not the login: their IDs can differ. */
  private readonly personQuery = injectQuery(() => this.usersRepository.user());
  protected readonly personId = computed(() => this.personQuery.data()?.id);
  protected readonly noPerson = computed(
    () => this.personQuery.error()?.status === 404
  );

  protected readonly issuesQuery = injectQuery(() => {
    const personId = this.personId();
    const params: IssuesRequestParamDto = {
      assignee: personId ? [personId] : [],
      category: ['TODO', 'IN_PROGRESS'],
      $sort: ['updated,desc'],
      $top: MAX_ISSUES,
    };

    return {
      queryKey: ISSUES_KEYS.criteria(params),
      queryFn: () => lastValueFrom(this.issuesApiService.read(params)),
      // without a person, the filter would be left out
      enabled: !!personId,
    };
  });

  protected readonly failedQuery = computed(() =>
    [this.personQuery, this.issuesQuery].find(query => query.isError())
  );

  protected readonly total = computed(
    () => this.issuesQuery.data()?.meta.totalCount ?? 0
  );
  protected readonly countKey = computed(() => {
    const shown = this.issuesQuery.data()?.data.length ?? 0;
    if (shown < this.total()) {
      return 'countShown';
    }
    return this.total() === 1 ? 'countOne' : 'count';
  });

  protected issueLink(issue: IssueDto): unknown[] {
    return ['/projects', issue.project.slug, 'issues', issue.businessId];
  }
}
