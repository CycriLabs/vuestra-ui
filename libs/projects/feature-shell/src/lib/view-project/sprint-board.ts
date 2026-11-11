import {
  booleanAttribute,
  Component,
  computed,
  input,
  output,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '@vuestra/components/button';
import { Card } from '@vuestra/components/card';
import { Icon } from '@vuestra/components/icon';
import { Progress } from '@vuestra/components/progress';
import { Tag } from '@vuestra/components/tag';
import { translateSignal, TranslocoDirective } from '@vuestra/core/i18n';
import { TranslocoDatePipe } from '@vuestra/core/l10n';
import {
  BoardCell,
  BoardMove,
  VpBoard,
  VpBoardCardDef,
} from '@vuestra/pro/board';
import { IssueType, SprintDto, WorkflowDto } from '@vuestra/projects/api';
import {
  formatEstimation,
  IssueCard,
  IssueCardModel,
  SprintEndTag,
} from '@vuestra/projects/ui';
import { parseISO } from 'date-fns';
import { assigneeOptions, BoardFilterBar } from './board-filter-bar';
import {
  isKanbanTransition,
  kanbanColumnOf,
  kanbanColumns,
  withOtherStatesColumn,
} from './kanban-board-layout';
import {
  filterIssues,
  remainingDays,
  ScrumIssue,
  sprintProgress,
} from './scrum-layout';

/**
 * The issues of the active sprint on a board whose columns are the workflow
 * states. The sprint card on top shows the dates, the goal and done vs.
 * committed estimation with "Complete sprint" as the view's primary action.
 * Cards can be filtered and only moved along a transition of the workflow; a
 * move is emitted as `moved`.
 */
@Component({
  selector: 'sprint-board',
  imports: [
    RouterLink,
    TranslocoDirective,
    TranslocoDatePipe,
    VpBoard,
    VpBoardCardDef,
    Button,
    Card,
    Icon,
    IssueCard,
    Progress,
    SprintEndTag,
    Tag,
    BoardFilterBar,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secViewSprint'">
      <vx-card class="mb-4" flush>
        <div class="flex flex-wrap items-center gap-x-8 gap-y-3 px-5 py-4">
          <div class="flex min-w-0 flex-1 flex-col gap-1">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-semibold">{{ sprint().name }}</span>
              <vx-tag variant="success">{{ t('active') }}</vx-tag>
              <sprint-end-tag [remainingDays]="remaining()" />
              @let start = sprint().startDate;
              @let end = sprint().endDate;
              @if (start && end) {
                <span class="text-muted-foreground text-xs">
                  {{ date(start) | translocoDate: dateFormat }} –
                  {{ date(end) | translocoDate: dateFormat }}
                </span>
              }
            </div>
            <span
              class="text-sm"
              data-testid="goal"
              [class.text-muted-foreground]="!sprint().goal"
            >
              {{ sprint().goal || t('noGoal') }}
            </span>
          </div>

          <div class="flex w-64 flex-col gap-1" data-testid="progress">
            <div class="flex items-baseline justify-between text-sm">
              <span class="text-muted-foreground">{{ t('done') }}</span>
              <span class="font-medium tabular-nums">{{
                progressLabel()
              }}</span>
            </div>
            <vx-progress
              size="s"
              type="success"
              [attr.aria-label]="t('done')"
              [percentage]="progressPercentage()"
            />
            <span class="text-muted-foreground text-xs">
              {{ t('issuesDone', issueProgress()) }}
            </span>
          </div>

          <button vx-button (click)="completeSprint.emit(sprint())">
            {{ t('complete') }}
          </button>
        </div>
      </vx-card>

      <board-filter-bar
        class="mb-3"
        [assigneeOptions]="assigneeOptions()"
        [(assignees)]="assignees"
        [(query)]="query"
        [(types)]="types"
      >
        <a
          class="text-primary ms-auto flex items-center gap-1 text-sm hover:underline"
          [routerLink]="backlogLink()"
        >
          {{ t('planInBacklog') }}
          <vx-icon size="s">arrow_forward</vx-icon>
        </a>
      </board-filter-bar>

      <vp-board
        class="min-h-0 flex-1"
        [canDrop]="canDrop"
        [columnOf]="stateOf"
        [columns]="columns()"
        [disabled]="disabled()"
        [emptyLabel]="noIssues()"
        [items]="filteredIssues()"
        [trackBy]="idOf"
        (moved)="moved.emit($event)"
      >
        <ng-template let-issue vpBoardCard>
          <issue-card [issue]="card(issue)" />
        </ng-template>
      </vp-board>
    </ng-container>
  `,
  host: {
    class: 'flex flex-col h-full',
  },
})
export class SprintBoard {
  readonly sprint = input.required<SprintDto>();
  readonly workflow = input.required<WorkflowDto>();
  /** The issues of the sprint. */
  readonly issues = input.required<readonly ScrumIssue[]>();
  readonly projectSlug = input.required<string>();
  /** Display names of the assignees by ID. */
  readonly assigneeNames = input<ReadonlyMap<string, string>>(new Map());
  /** Disables drag & drop, e.g. while a move is saved. */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Today, for the remaining days. */
  readonly today = input<Date>(new Date());

  readonly moved = output<BoardMove<ScrumIssue>>();
  readonly completeSprint = output<SprintDto>();

  protected readonly dateFormat = { dateStyle: 'medium' } as const;

  protected readonly query = signal('');
  protected readonly assignees = signal<string[]>([]);
  protected readonly types = signal<IssueType[]>([]);

  // Resolved within the `projects` scope of the routes.
  protected readonly noIssues = translateSignal('board.noIssues');
  private readonly otherStates = translateSignal('board.otherStates');

  protected readonly assigneeOptions = computed(() =>
    assigneeOptions(this.issues(), this.assigneeNames())
  );

  protected readonly columns = computed(() =>
    withOtherStatesColumn(
      kanbanColumns({}, this.workflow()),
      this.workflow(),
      this.issues().map(issue => issue.workflowStateId),
      this.otherStates()
    )
  );

  protected readonly filteredIssues = computed(() =>
    filterIssues(this.issues(), {
      assignees: this.assignees(),
      types: this.types(),
      query: this.query(),
    })
  );

  private readonly doneStateIds = computed(
    () =>
      new Set(
        this.workflow()
          .states.filter(state => state.category === 'DONE')
          .map(state => state.id)
      )
  );
  private readonly progress = computed(() =>
    sprintProgress(this.issues(), this.doneStateIds())
  );
  protected readonly progressPercentage = computed(() => {
    const { committed, done } = this.progress();
    return committed === 0 ? 0 : Math.round((done / committed) * 100);
  });
  protected readonly progressLabel = computed(() => {
    const { committed, done } = this.progress();
    return `${formatEstimation(done)} / ${formatEstimation(committed)}`;
  });
  protected readonly issueProgress = computed(() => {
    const done = this.doneStateIds();
    return {
      done: this.issues().filter(
        issue => !!issue.workflowStateId && done.has(issue.workflowStateId)
      ).length,
      total: this.issues().length,
    };
  });

  protected readonly remaining = computed(() =>
    remainingDays(this.sprint(), this.today())
  );

  protected readonly backlogLink = computed(() => [
    '/projects',
    this.projectSlug(),
    'backlog',
  ]);

  private readonly project = computed(() => ({ slug: this.projectSlug() }));

  protected readonly stateOf = (issue: ScrumIssue) =>
    kanbanColumnOf(this.workflow(), issue.workflowStateId);
  protected readonly idOf = (issue: ScrumIssue) => issue.id;

  protected readonly canDrop = (issue: ScrumIssue, to: BoardCell) =>
    !!issue.workflowStateId &&
    isKanbanTransition(this.workflow(), issue.workflowStateId, to.columnId);

  protected date(value: string): Date {
    return parseISO(value);
  }

  protected card(issue: ScrumIssue): IssueCardModel {
    const assignee = issue.assignee
      ? this.assigneeNames().get(issue.assignee)
      : undefined;
    return {
      businessId: issue.businessId,
      title: issue.title,
      type: issue.type,
      priority: issue.priority,
      estimation: issue.estimation,
      project: this.project(),
      assignee: assignee ? { name: assignee } : undefined,
    };
  }
}
