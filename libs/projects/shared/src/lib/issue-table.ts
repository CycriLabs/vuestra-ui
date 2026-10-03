import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { SortParameter } from '@eam-js/backend/api';
import {
  CellDef,
  dateColumn,
  DataTable,
  linkColumn,
  TableColumn,
  TableState,
  templateColumn,
  textColumn,
} from '@eam-js/components/table';
import { injectQuery, keepPreviousData } from '@eam-js/core/http';
import { PersonAvatarLazy } from '@eam-js/persons/shared';
import { IssueDto, IssuesRequestParamDto } from '@eam-js/projects/api';
import { ISSUES_KEYS, IssuesApiService } from '@eam-js/projects/data-access';
import { IssuePriorityTag, IssueTypeIcon } from '@eam-js/projects/ui';
import { lastValueFrom } from 'rxjs';

const I18N = 'projects.secIssuesOverview';

function issueLink(issue: IssueDto): string {
  return `/projects/${issue.project?.slug}/issues/${issue.businessId}`;
}

@Component({
  selector: 'issue-table',
  imports: [
    DataTable,
    CellDef,
    IssueTypeIcon,
    IssuePriorityTag,
    PersonAvatarLazy,
  ],
  template: `
    <eamx-data-table
      class="h-full"
      selectable
      [columns]="columns"
      [data]="issues()"
      [loading]="query.isFetching()"
      [rowId]="rowId"
      [selected]="selection()"
      [showSelectAll]="false"
      [totalItems]="totalItems()"
      (selectedChange)="onSelectionChange($event)"
      (stateChange)="onStateChange($event)"
    >
      <ng-template eamxCellDef="type" let-issue>
        <issue-type-icon [type]="issue.type" />
      </ng-template>

      <ng-template eamxCellDef="priority" let-issue>
        <issue-priority-tag [priority]="issue.priority" />
      </ng-template>

      <ng-template eamxCellDef="creator" let-issue>
        @if (issue.creator) {
          <person-avatar-lazy
            class="cursor-pointer"
            [personId]="issue.creator"
          />
        }
      </ng-template>

      <ng-template eamxCellDef="assignee" let-issue>
        @if (issue.assignee) {
          <person-avatar-lazy
            class="cursor-pointer"
            [personId]="issue.assignee"
          />
        }
      </ng-template>
    </eamx-data-table>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col h-full min-h-0' },
})
export class IssueTable {
  readonly filter = input<IssuesRequestParamDto>();

  readonly selectionChange = output<IssueDto[]>();

  private readonly issuesApiService = inject(IssuesApiService);

  protected readonly selection = signal<readonly IssueDto[]>([]);
  protected readonly state = signal<TableState>({
    pageIndex: 1,
    pageSize: 25,
    sort: null,
  });

  protected readonly columns: TableColumn<IssueDto>[] = [
    templateColumn<IssueDto>('type', `${I18N}.type`, { width: '4rem' }),
    linkColumn<IssueDto, 'businessId'>('businessId', `${I18N}.key`, issueLink),
    linkColumn<IssueDto, 'title'>('title', `${I18N}.title`, issueLink),
    textColumn<IssueDto, 'workflowState'>('workflowState', `${I18N}.state`, {
      sortable: false,
      value: issue => issue.workflowState?.name,
    }),
    templateColumn<IssueDto>('priority', `${I18N}.priority`, {
      sortable: true,
    }),
    dateColumn<IssueDto, 'created'>('created', `${I18N}.created`),
    dateColumn<IssueDto, 'updated'>('updated', `${I18N}.updated`),
    dateColumn<IssueDto, 'startDate'>('startDate', `${I18N}.startDate`),
    dateColumn<IssueDto, 'dueDate'>('dueDate', `${I18N}.dueDate`),
    templateColumn<IssueDto>('creator', `${I18N}.creator`, {
      sortable: false,
    }),
    templateColumn<IssueDto>('assignee', `${I18N}.assignee`, {
      sortable: false,
    }),
    linkColumn<IssueDto, 'project'>(
      'project',
      `${I18N}.project`,
      issue => `/projects/${issue.project?.slug}`,
      { sortable: false, value: issue => issue.project?.title }
    ),
  ];

  protected readonly rowId = (issue: IssueDto) => issue.businessId;

  private readonly requestParams = computed<IssuesRequestParamDto>(() => {
    const { pageIndex, pageSize, sort } = this.state();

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

  protected onStateChange(state: TableState): void {
    this.state.set(state);
    this.selection.set([]);
    this.selectionChange.emit([]);
  }

  protected onSelectionChange(selection: readonly IssueDto[]): void {
    this.selection.set(selection);
    this.selectionChange.emit([...selection]);
  }
}
