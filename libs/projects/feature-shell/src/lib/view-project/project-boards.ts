import {
  Component,
  computed,
  inject,
  Signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import {
  VpBoard,
  VpBoardCardDef,
  BoardCell,
  BoardColumn,
  BoardMove,
} from '@vuestra/pro/board';
import { Button } from '@vuestra/components/button';
import { FilterBar } from '@vuestra/components/filter-bar';
import { Icon } from '@vuestra/components/icon';
import { ApiErrorBox, NotificationBox } from '@vuestra/components/notification';
import { MenuImports } from '@vuestra/components/menu';
import { SkeletonDirective } from '@vuestra/components/skeleton';
import { translateSignal, TranslocoDirective } from '@vuestra/core/i18n';
import { IssueCard, IssueCardModel } from '@vuestra/projects/ui';
import { Observable, of } from 'rxjs';
import { assigneeOptions, boardFilters, issueFilter } from './board-filters';
import { boardIssue } from './board-issue';
import { IssueSidebar } from './issue-sidebar';
import {
  isKanbanTransition,
  kanbanColumnOf,
  kanbanColumns,
  kanbanSwimlaneOf,
  kanbanSwimlanes,
  withOtherStatesColumn,
} from './kanban-board-layout';
import { ProjectBoardsStore } from './project-boards-store';
import { filterIssues } from './scrum-layout';
import { ViewProjectStore } from './view-project-store';

interface KanbanCard {
  readonly id: string;
  readonly stateId: string;
  readonly assignee?: string;
  readonly swimlaneId: string | null;
  readonly issue: IssueCardModel;
}

/**
 * Kanban boards of the project. Moving a card changes the workflow state of
 * its issue; only moves along a transition of the workflow can be dropped.
 */
@Component({
  selector: 'project-boards',
  imports: [
    TranslocoDirective,
    ApiErrorBox,
    VpBoard,
    VpBoardCardDef,
    Button,
    Icon,
    MenuImports,
    NotificationBox,
    SkeletonDirective,
    IssueCard,
    IssueSidebar,
    FilterBar,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secViewBoards'">
      @if (projectQuery.isError()) {
        <vx-api-error-box [query]="projectQuery" />
      } @else if (projectQuery.isLoading()) {
        <div *vxSkeleton="true; height: '300px'"></div>
      } @else if (projectQuery.isSuccess() && !store.workflowId()) {
        <vx-notification-box type="info">
          {{ t('noWorkflow') }}
        </vx-notification-box>
      } @else if (boardsQuery.isError()) {
        <vx-api-error-box [query]="boardsQuery" />
      } @else if (workflowQuery.isError()) {
        <vx-api-error-box [query]="workflowQuery" />
      } @else if (boardsQuery.isSuccess() && workflowQuery.isSuccess()) {
        <div class="mb-3 flex flex-wrap items-center gap-2">
          @if (board(); as board) {
            <button
              variant="outline"
              vx-button
              [attr.aria-label]="t('selectBoard')"
              [vxMenuTrigger]="boardMenu"
            >
              <vx-icon size="s">view_kanban</vx-icon>
              {{ board.name }}
              <vx-icon size="s">expand_more</vx-icon>
            </button>
            <vx-menu #boardMenu="ngMenu" (itemSelected)="selectBoard($event)">
              @for (option of boards(); track option.id) {
                <div
                  role="menuitemradio"
                  vxMenuItem
                  [attr.aria-checked]="option.id === board.id"
                  [value]="option.id"
                >
                  <span class="grow truncate">{{ option.name }}</span>
                  <vx-icon
                    aria-hidden="true"
                    size="s"
                    [class.invisible]="option.id !== board.id"
                  >
                    check
                  </vx-icon>
                </div>
              }
            </vx-menu>

            <vx-filter-bar class="min-w-0 flex-1" [state]="filters" />

            <span class="text-muted-foreground text-sm">
              {{
                t('swimlanes', { names: swimlaneNames() || t('noSwimlanes') })
              }}
            </span>
            @if (canEdit()) {
              <button
                variant="outline"
                vx-button
                (click)="store.openSettingsDialog(board)"
              >
                <vx-icon size="s">settings</vx-icon> {{ t('editBoard') }}
              </button>
            }
          }
          @if (canEdit()) {
            <button
              variant="outline"
              vx-button
              [class.ms-auto]="!board()"
              (click)="store.openSettingsDialog()"
            >
              <vx-icon size="s">add</vx-icon> {{ t('createBoard') }}
            </button>
          }
        </div>

        <div class="flex min-h-80 grow basis-0 gap-4">
          <div class="flex min-w-0 flex-1 flex-col">
            @if (boards().length === 0) {
              <vx-notification-box type="info">
                {{ t('noBoards') }}
              </vx-notification-box>
            } @else if (issuesQuery.isError()) {
              <vx-api-error-box [query]="issuesQuery" />
            } @else if (issuesQuery.isLoading()) {
              <div *vxSkeleton="true; height: '300px'"></div>
            } @else if (board()) {
              <vp-board
                class="min-h-0 flex-1"
                [addLabel]="newIssue()"
                [canAdd]="canAdd"
                [canDrop]="canDrop"
                [columnOf]="stateOf"
                [columns]="columns()"
                [disabled]="moving() || !canEdit()"
                [emptyLabel]="noIssues()"
                [items]="filteredCards()"
                [swimlaneOf]="swimlaneOf"
                [swimlanes]="swimlanes()"
                [trackBy]="idOf"
                (add)="createIssue()"
                (moved)="onMoved($event)"
              >
                <ng-template let-card vpBoardCard>
                  <issue-card
                    [active]="card.issue.businessId === openIssue.key()"
                    [issue]="card.issue"
                    (opened)="openIssue.open(card.issue.businessId)"
                  />
                </ng-template>
              </vp-board>
            }
          </div>

          @if (openIssue.key(); as key) {
            <issue-sidebar
              [businessId]="key"
              [projectSlug]="projectQuery.data()?.slug ?? ''"
              (closed)="openIssue.close()"
            />
          }
        </div>
      } @else {
        <div *vxSkeleton="true; height: '300px'"></div>
      }
    </ng-container>
  `,
  providers: [ProjectBoardsStore],
  host: {
    class: 'flex grow flex-col',
  },
})
export class ProjectBoards {
  protected readonly store = inject(ProjectBoardsStore);
  private readonly projectStore = inject(ViewProjectStore);

  protected readonly canEdit = this.projectStore.canEdit;
  protected readonly projectQuery = this.store.projectQuery;
  protected readonly boardsQuery = this.store.boardsQuery;
  protected readonly workflowQuery = this.store.workflowQuery;
  protected readonly issuesQuery = this.store.issuesQuery;

  protected readonly boards = this.store.boards;
  protected readonly board = this.store.board;

  /** Disables moving cards while a move is saved. */
  protected readonly moving: Signal<boolean> =
    this.store.moveIssueMutation.isPending;

  private readonly issueCards = viewChildren(IssueCard);
  private readonly sidebar = viewChild(IssueSidebar);
  protected readonly openIssue = boardIssue(this.issueCards);

  protected readonly filters = boardFilters(() => this.assigneeOptions());

  // Resolved within the `projects` scope of the routes.
  private readonly defaultSwimlaneTitle = translateSignal(
    'secViewBoards.defaultSwimlane'
  );
  protected readonly noIssues = translateSignal('board.noIssues');
  protected readonly newIssue = translateSignal('board.newIssue');
  private readonly otherStates = translateSignal('board.otherStates');

  protected readonly columns = computed(() => {
    const board = this.board();
    const workflow = this.workflowQuery.data();
    return board && workflow
      ? withOtherStatesColumn(
          kanbanColumns(board, workflow),
          workflow,
          this.cards().map(card => card.stateId),
          this.otherStates()
        )
      : [];
  });

  /** Names of the board's swimlanes, empty without swimlanes. */
  protected readonly swimlaneNames = computed(() =>
    this.swimlanes()
      .slice(0, -1)
      .map(swimlane => swimlane.title)
      .join(', ')
  );

  protected readonly swimlanes = computed(() => {
    const board = this.board();
    return board ? kanbanSwimlanes(board, this.defaultSwimlaneTitle()) : [];
  });

  protected readonly cards = computed<KanbanCard[]>(() => {
    const board = this.board();
    const slug = this.projectQuery.data()?.slug;
    const issues = this.issuesQuery.data();
    if (!board || !slug || !issues) {
      return [];
    }

    const assignees = this.store.assigneeNames();
    return issues.swimlanes.flatMap(swimlane =>
      swimlane.states.flatMap(state =>
        state.issues.map(issue => {
          const assignee = issue.assignee && assignees.get(issue.assignee);
          return {
            id: issue.id,
            stateId: state.workflowStateId,
            assignee: issue.assignee ?? undefined,
            swimlaneId: kanbanSwimlaneOf(board, swimlane.swimlaneId),
            issue: {
              businessId: issue.businessId,
              title: issue.title,
              type: issue.type,
              priority: issue.priority,
              estimation: issue.estimation,
              project: { slug },
              assignee: assignee ? { name: assignee } : undefined,
            },
          };
        })
      )
    );
  });

  protected readonly assigneeOptions = computed(() =>
    assigneeOptions(this.cards(), this.store.assigneeNames())
  );

  protected readonly filteredCards = computed(() =>
    filterIssues(
      this.cards().map(card => ({
        ...card,
        title: card.issue.title,
        businessId: card.issue.businessId,
        type: card.issue.type,
      })),
      issueFilter(this.filters.value())
    )
  );

  protected readonly stateOf = (card: KanbanCard) =>
    kanbanColumnOf(this.workflowQuery.data() ?? { states: [] }, card.stateId);
  /** Only the first column offers creating an issue, new issues start there. */
  protected readonly canAdd = (column: BoardColumn) =>
    column.id === this.columns()[0]?.id && this.projectStore.canCreateIssues();
  protected readonly swimlaneOf = (card: KanbanCard) => card.swimlaneId;
  protected readonly idOf = (card: KanbanCard) => card.id;

  protected readonly canDrop = (card: KanbanCard, to: BoardCell) => {
    const workflow = this.workflowQuery.data();
    return (
      !!workflow && isKanbanTransition(workflow, card.stateId, to.columnId)
    );
  };

  /** Asks before an unsaved text of the open issue gets lost. */
  confirmLeave(): Observable<boolean> {
    return this.sidebar()?.confirmLeave() ?? of(true);
  }

  protected selectBoard(id: unknown) {
    if (typeof id === 'string') {
      this.store.selectBoard(id);
    }
  }

  protected createIssue() {
    const project = this.projectQuery.data();
    if (project) {
      this.projectStore.openCreateIssueDialog(project);
    }
  }

  protected onMoved(move: BoardMove<KanbanCard>) {
    // Cards are ordered by the board; only the workflow state is saved.
    if (move.from.columnId === move.to.columnId) {
      return;
    }

    this.store.moveIssueMutation.mutate(
      { issue: move.item.issue, workflowStateId: move.to.columnId },
      { onError: () => move.revert() }
    );
  }
}
