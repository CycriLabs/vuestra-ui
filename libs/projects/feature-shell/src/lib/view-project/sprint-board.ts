import {
  booleanAttribute,
  Component,
  computed,
  input,
  output,
  signal,
} from '@angular/core';
import {
  VpBoard,
  VpBoardCardDef,
  BoardCell,
  BoardMove,
} from '@vuestra/pro/board';
import { CardImports } from '@vuestra/components/card';
import { Progress } from '@vuestra/components/progress';
import { Select } from '@vuestra/components/select';
import { translate, TranslocoDirective } from '@vuestra/core/i18n';
import {
  IssueType,
  IssueTypeMapping,
  SprintDto,
  WorkflowDto,
} from '@vuestra/projects/api';
import {
  formatEstimation,
  IssueCard,
  IssueCardModel,
} from '@vuestra/projects/ui';
import { isKanbanTransition, kanbanColumns } from './kanban-board-layout';
import {
  filterIssues,
  remainingDays,
  ScrumIssue,
  sprintProgress,
} from './scrum-layout';

/**
 * The issues of the active sprint on a board whose columns are the workflow
 * states. Shows the sprint's goal, remaining days and done vs. committed
 * estimation, and filters the issues by assignee and type. Cards can only be
 * moved along a transition of the workflow; a move is emitted as `moved`.
 */
@Component({
  selector: 'sprint-board',
  imports: [
    TranslocoDirective,
    VpBoard,
    VpBoardCardDef,
    CardImports,
    IssueCard,
    Progress,
    Select,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secViewSprint'">
      <vx-card class="mb-3">
        <vx-card-content class="flex flex-wrap items-center gap-x-6 gap-y-2">
          <div class="flex min-w-0 flex-col">
            <span class="font-bold">{{ sprint().name }}</span>
            @if (sprint().goal) {
              <span class="text-muted-foreground text-xs">{{
                sprint().goal
              }}</span>
            }
          </div>

          <span class="text-sm" data-testid="remaining">
            @let days = remaining();
            @if (days === null) {
              {{ t('noEndDate') }}
            } @else if (days > 1) {
              {{ t('daysLeft', { days }) }}
            } @else if (days === 1) {
              {{ t('lastDay') }}
            } @else {
              {{ t('ended') }}
            }
          </span>

          <vx-progress
            class="ml-auto w-72"
            size="s"
            type="success"
            [label]="t('done')"
            [percentage]="progressPercentage()"
            [valueLabel]="progressLabel()"
          />
        </vx-card-content>
      </vx-card>

      <div class="mb-2 flex items-center justify-end gap-2">
        <vx-select
          bindLabel="label"
          bindValue="value"
          class="w-64"
          multiple
          [ariaLabel]="t('assignees')"
          [items]="assigneeOptions()"
          [placeholder]="t('allAssignees')"
          [(value)]="assignees"
        />
        <vx-select
          bindLabel="label"
          bindValue="value"
          class="w-48"
          multiple
          [ariaLabel]="t('types')"
          [items]="typeOptions"
          [placeholder]="t('allTypes')"
          [searchable]="false"
          [(value)]="types"
        />
      </div>

      <vp-board
        class="min-h-0 flex-1"
        [canDrop]="canDrop"
        [columnOf]="stateOf"
        [columns]="columns()"
        [disabled]="disabled()"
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

  protected readonly assignees = signal<string[]>([]);
  protected readonly types = signal<IssueType[]>([]);

  protected readonly typeOptions = Object.entries(IssueTypeMapping).map(
    ([value, label]) => ({ value, label: translate(label) })
  );

  /** The assignees of the sprint's issues. */
  protected readonly assigneeOptions = computed(() =>
    [
      ...new Set(
        this.issues().flatMap(issue => (issue.assignee ? [issue.assignee] : []))
      ),
    ]
      .map(id => ({ value: id, label: this.assigneeNames().get(id) ?? id }))
      .sort((a, b) => a.label.localeCompare(b.label))
  );

  protected readonly columns = computed(() =>
    kanbanColumns({}, this.workflow())
  );

  protected readonly filteredIssues = computed(() =>
    filterIssues(this.issues(), {
      assignees: this.assignees(),
      types: this.types(),
    })
  );

  private readonly progress = computed(() =>
    sprintProgress(
      this.issues(),
      new Set(
        this.workflow()
          .states.filter(state => state.category === 'DONE')
          .map(state => state.id)
      )
    )
  );
  protected readonly progressPercentage = computed(() => {
    const { committed, done } = this.progress();
    return committed === 0 ? 0 : Math.round((done / committed) * 100);
  });
  protected readonly progressLabel = computed(() => {
    const { committed, done } = this.progress();
    return `${formatEstimation(done)} / ${formatEstimation(committed)}`;
  });

  protected readonly remaining = computed(() =>
    remainingDays(this.sprint(), this.today())
  );

  private readonly project = computed(() => ({ slug: this.projectSlug() }));

  protected readonly stateOf = (issue: ScrumIssue) =>
    issue.workflowStateId ?? '';
  protected readonly idOf = (issue: ScrumIssue) => issue.id;

  protected readonly canDrop = (issue: ScrumIssue, to: BoardCell) =>
    !!issue.workflowStateId &&
    isKanbanTransition(this.workflow(), issue.workflowStateId, to.columnId);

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
