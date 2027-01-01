import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '@vuestra/components/button';
import { DateTimeDisplayComponent } from '@vuestra/components/date-time-display';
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
import { DateFormatOptions } from '@vuestra/core/l10n';
import { Widget, WidgetConfig, WidgetFrame } from '@vuestra/dashboard/widgets';
import { IssueDto } from '@vuestra/projects/api';
import {
  PROJECT_ISSUES_KEYS,
  ProjectIssuesApiService,
  ProjectsApiService,
} from '@vuestra/projects/data-access';
import { IssueKey, WorkflowStateLabel } from '@vuestra/projects/ui';
import { lastValueFrom } from 'rxjs';
import { provideProjectsWidgetsI18nScope } from '../i18n';
import { chosenProjectOptions, projectSlugOf } from './config';

const I18N = 'projectsWidgets.lastCreatedIssues';
const MAX_ISSUES = 10;

const COLUMNS: TableColumn<IssueDto>[] = [
  templateColumn('key', `${I18N}.key`, { width: '7rem' }),
  templateColumn('title', `${I18N}.issueTitle`),
  templateColumn('state', `${I18N}.state`),
  templateColumn('created', `${I18N}.created`),
];

/** The issues created last in the project chosen in the settings. */
@Component({
  selector: 'last-created-issues',
  imports: [
    RouterLink,
    TranslocoDirective,
    ApiErrorBox,
    Button,
    CellDef,
    DataTable,
    DateTimeDisplayComponent,
    SkeletonDirective,
    IssueKey,
    WorkflowStateLabel,
  ],
  template: `
    <ng-container
      *transloco="let t; prefix: 'projectsWidgets.lastCreatedIssues'"
    >
      @if (missingProject(); as reason) {
        <div class="flex flex-col items-start gap-3 p-4 text-sm">
          <p class="text-muted-foreground">{{ t(reason) }}</p>
          <button
            size="sm"
            type="button"
            variant="outline"
            vxButton
            (click)="frame.openSettings()"
          >
            {{ t('chooseProject') }}
          </button>
        </div>
      } @else if (failedQuery(); as query) {
        <div class="flex flex-col items-start gap-3 overflow-auto p-4">
          <vx-api-error-box class="w-full" [query]="query" />
          <button
            size="sm"
            type="button"
            variant="outline"
            vxButton
            (click)="query.refetch()"
          >
            {{ t('retry') }}
          </button>
        </div>
      } @else {
        @let project = projectQuery.data();
        @let issues = issuesQuery.data()?.data;
        @if (project && issues) {
          <a
            class="text-primary truncate border-b px-4 py-2 text-sm font-medium hover:underline"
            [routerLink]="['/projects', project.slug]"
          >
            {{ project.title }}
          </a>
          @if (issues.length === 0) {
            <p class="text-muted-foreground p-4 text-sm">{{ t('empty') }}</p>
          } @else {
            <vx-data-table
              class="min-h-0 flex-1"
              [columns]="columns"
              [data]="issues"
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
              <ng-template let-issue vxCellDef="created">
                <vx-date-time
                  class="text-muted-foreground whitespace-nowrap"
                  [date]="issue.created"
                  [options]="dateOptions"
                />
              </ng-template>
            </vx-data-table>
          }
        } @else {
          <div class="overflow-hidden p-4">
            <div
              *vxSkeleton="true; repeat: 5; className: 'mb-2'; height: '32px'"
            ></div>
          </div>
        }
      }
    </ng-container>
  `,
  providers: [provideProjectsWidgetsI18nScope()],
  host: { class: 'flex h-full flex-col' },
})
export class LastCreatedIssues implements Widget {
  readonly config = input<WidgetConfig>({});

  private readonly projectsApiService = inject(ProjectsApiService);
  private readonly projectIssuesApiService = inject(ProjectIssuesApiService);
  protected readonly frame = inject(WidgetFrame);

  protected readonly columns = COLUMNS;
  protected readonly dateOptions: DateFormatOptions = {
    dateStyle: 'short',
    timeStyle: 'short',
  };
  protected readonly rowId = (issue: IssueDto) => issue.id;

  private readonly projectSlug = computed(() => projectSlugOf(this.config()));

  protected readonly projectQuery = injectQuery(() =>
    chosenProjectOptions(this.projectsApiService, this.projectSlug())
  );

  protected readonly issuesQuery = injectQuery(() => {
    const slug = this.projectSlug();
    return {
      queryKey: [...PROJECT_ISSUES_KEYS.issues(slug ?? ''), 'lastCreated'],
      queryFn: () =>
        lastValueFrom(
          this.projectIssuesApiService.read(slug ?? '', {
            $top: MAX_ISSUES,
            $sort: ['created,desc'],
          })
        ),
      enabled: !!slug,
    };
  });

  protected readonly failedQuery = computed(() =>
    [this.projectQuery, this.issuesQuery].find(query => query.isError())
  );

  /** Translation key of the reason why there is no project to show. */
  protected readonly missingProject = computed(() => {
    if (!this.projectSlug()) {
      return 'noProject';
    }
    return this.failedQuery()?.error()?.status === 404 ? 'unavailable' : null;
  });

  protected issueLink(issue: IssueDto): unknown[] {
    return ['/projects', issue.project.slug, 'issues', issue.businessId];
  }
}
