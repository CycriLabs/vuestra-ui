import { Component, computed, inject, input, model } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SortParameter } from '@vuestra/backend/api';
import { DateTimeDisplayComponent } from '@vuestra/components/date-time-display';
import { CellDef, DataTable, TableStore } from '@vuestra/components/table';
import { Tag } from '@vuestra/components/tag';
import { injectQuery, keepPreviousData } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import {
  DateFormatOptions,
  TimeAgoPipe,
  TranslocoDatePipe,
} from '@vuestra/core/l10n';
import { PersonAvatarLazy } from '@vuestra/persons/shared';
import { IssueDto, IssuesRequestParamDto } from '@vuestra/projects/api';
import { ISSUES_KEYS, IssuesApiService } from '@vuestra/projects/data-access';
import {
  DueDate,
  IssueKey,
  IssuePriorityLabel,
  UnassignedAvatar,
  WorkflowStateLabel,
} from '@vuestra/projects/ui';
import { lastValueFrom } from 'rxjs';

/**
 * Issues matching `filter` as a paged table with selectable rows, with the
 * columns, page and sort of `table` (see `issueTableState()`). The footer
 * shows the number of issues and a menu to choose the columns.
 */
@Component({
  selector: 'issue-table',
  imports: [
    RouterLink,
    TranslocoDirective,
    CellDef,
    DataTable,
    DateTimeDisplayComponent,
    Tag,
    DueDate,
    IssueKey,
    IssuePriorityLabel,
    PersonAvatarLazy,
    TimeAgoPipe,
    TranslocoDatePipe,
    UnassignedAvatar,
    WorkflowStateLabel,
  ],
  template: `
    <vx-data-table
      *transloco="let t; prefix: 'projects.secIssuesOverview'"
      class="min-h-0 flex-1"
      selectable
      [data]="issues()"
      [loading]="query.isFetching()"
      [rowId]="rowId"
      [selected]="selected()"
      [showSelectAll]="false"
      [store]="table()"
      [totalItems]="totalItems()"
      (selectedChange)="selected.set($event)"
      (stateChange)="selected.set([])"
    >
      <ng-template let-issue vxCellDef="businessId">
        <issue-key [issue]="issue" />
      </ng-template>

      <ng-template let-issue vxCellDef="title">
        <a
          class="text-foreground block min-w-48 font-medium hover:underline"
          [routerLink]="link(issue)"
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

      <ng-template let-issue vxCellDef="assignee">
        @if (issue.assignee) {
          <person-avatar-lazy [personId]="issue.assignee" />
        } @else {
          <unassigned-avatar />
        }
      </ng-template>

      <ng-template let-issue vxCellDef="dueDate">
        <due-date
          [date]="issue.dueDate"
          [done]="issue.workflowState?.category === 'DONE'"
        />
      </ng-template>

      <ng-template let-issue vxCellDef="project">
        @if (issue.project) {
          <a outline vx-tag [routerLink]="['/projects', issue.project.slug]">
            {{ issue.project.title }}
          </a>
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

      <ng-template let-issue vxCellDef="created">
        <vx-date-time
          class="text-muted-foreground whitespace-nowrap"
          [date]="issue.created"
          [options]="dateOptions"
        />
      </ng-template>

      <ng-template let-issue vxCellDef="startDate">
        @if (issue.startDate) {
          <vx-date-time
            class="whitespace-nowrap"
            [date]="issue.startDate"
            [options]="dateOptions"
          />
        } @else {
          <span class="text-muted-foreground">—</span>
        }
      </ng-template>

      <ng-template let-issue vxCellDef="creator">
        @if (issue.creator) {
          <person-avatar-lazy [personId]="issue.creator" />
        }
      </ng-template>

      <span class="text-muted-foreground text-sm" vxTableFooter>{{
        t(totalItems() === 1 ? 'countOne' : 'count', { count: totalItems() })
      }}</span>
    </vx-data-table>
  `,
  host: { class: 'flex flex-col h-full min-h-0' },
})
export class IssueTable {
  readonly filter = input<IssuesRequestParamDto>();
  /** Columns, page and sort. */
  readonly table = input.required<TableStore<IssueDto>>();
  /** Selected issues; cleared when the page or sort changes. */
  readonly selected = model<readonly IssueDto[]>([]);

  private readonly issuesApiService = inject(IssuesApiService);

  protected readonly dateOptions: DateFormatOptions = { dateStyle: 'medium' };
  protected readonly dateTimeOptions: DateFormatOptions = {
    dateStyle: 'medium',
    timeStyle: 'short',
  };
  protected readonly rowId = (issue: IssueDto) => issue.businessId;

  private readonly requestParams = computed<IssuesRequestParamDto>(() => {
    const { pageIndex, pageSize, sort } = this.table().state();

    return {
      ...(this.filter() ?? {}),
      $top: pageSize,
      $skip: (pageIndex - 1) * pageSize,
      ...(sort
        ? { $sort: [`${sort.columnId},${sort.direction}` as SortParameter] }
        : {}),
    };
  });

  protected readonly query = injectQuery(() => {
    const params = this.requestParams();

    return {
      queryKey: ISSUES_KEYS.criteria(params),
      queryFn: () => lastValueFrom(this.issuesApiService.read(params)),
      placeholderData: keepPreviousData,
    };
  });

  protected readonly issues = computed(() => this.query.data()?.data ?? []);
  protected readonly totalItems = computed(
    () => this.query.data()?.meta.totalCount ?? 0
  );

  protected link(issue: IssueDto): unknown[] {
    return ['/projects', issue.project?.slug, 'issues', issue.businessId];
  }
}
