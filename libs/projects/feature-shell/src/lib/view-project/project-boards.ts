import { Component, computed, inject, Signal } from '@angular/core';
import {
  VpBoard,
  VpBoardCardDef,
  BoardCell,
  BoardMove,
} from '@vuestra/pro/board';
import { Button } from '@vuestra/components/button';
import { Icon } from '@vuestra/components/icon';
import { ApiErrorBox, NotificationBox } from '@vuestra/components/notification';
import { Select } from '@vuestra/components/select';
import { SkeletonDirective } from '@vuestra/components/skeleton';
import { translateSignal, TranslocoDirective } from '@vuestra/core/i18n';
import { IssueCard, IssueCardModel } from '@vuestra/projects/ui';
import {
  isKanbanTransition,
  kanbanColumns,
  kanbanSwimlaneOf,
  kanbanSwimlanes,
} from './kanban-board-layout';
import { ProjectBoardsStore } from './project-boards-store';

interface KanbanCard {
  readonly id: string;
  readonly stateId: string;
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
    NotificationBox,
    Select,
    SkeletonDirective,
    IssueCard,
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
        <div class="mb-2 flex items-center justify-end gap-2">
          @if (boards().length > 0) {
            <vx-select
              bindLabel="name"
              bindValue="id"
              class="w-64"
              [ariaLabel]="t('board')"
              [clearable]="false"
              [items]="boards()"
              [placeholder]="t('selectBoard')"
              [(value)]="selectedBoardId"
            />
          }
          @if (board(); as board) {
            <button
              variant="outline"
              vx-button
              (click)="store.openSettingsDialog(board)"
            >
              <vx-icon>settings</vx-icon> {{ t('editBoard') }}
            </button>
          }
          <button
            variant="outline"
            vx-button
            (click)="store.openSettingsDialog()"
          >
            <vx-icon>add</vx-icon> {{ t('createBoard') }}
          </button>
        </div>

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
            [canDrop]="canDrop"
            [columnOf]="stateOf"
            [columns]="columns()"
            [disabled]="moving()"
            [items]="cards()"
            [swimlaneOf]="swimlaneOf"
            [swimlanes]="swimlanes()"
            [trackBy]="idOf"
            (moved)="onMoved($event)"
          >
            <ng-template let-card vpBoardCard>
              <issue-card [issue]="card.issue" />
            </ng-template>
          </vp-board>
        }
      } @else {
        <div *vxSkeleton="true; height: '300px'"></div>
      }
    </ng-container>
  `,
  providers: [ProjectBoardsStore],
  host: {
    class: 'flex flex-col h-full',
  },
})
export class ProjectBoards {
  protected readonly store = inject(ProjectBoardsStore);

  protected readonly projectQuery = this.store.projectQuery;
  protected readonly boardsQuery = this.store.boardsQuery;
  protected readonly workflowQuery = this.store.workflowQuery;
  protected readonly issuesQuery = this.store.issuesQuery;

  protected readonly boards = this.store.boards;
  protected readonly selectedBoardId = this.store.selectedBoardId;
  protected readonly board = this.store.board;

  /** Disables moving cards while a move is saved. */
  protected readonly moving: Signal<boolean> =
    this.store.moveIssueMutation.isPending;

  protected readonly columns = computed(() => {
    const board = this.board();
    const workflow = this.workflowQuery.data();
    return board && workflow ? kanbanColumns(board, workflow) : [];
  });

  // Resolved within the `projects` scope of the routes.
  private readonly defaultSwimlaneTitle = translateSignal(
    'secViewBoards.defaultSwimlane'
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

  protected readonly stateOf = (card: KanbanCard) => card.stateId;
  protected readonly swimlaneOf = (card: KanbanCard) => card.swimlaneId;
  protected readonly idOf = (card: KanbanCard) => card.id;

  protected readonly canDrop = (card: KanbanCard, to: BoardCell) => {
    const workflow = this.workflowQuery.data();
    return (
      !!workflow && isKanbanTransition(workflow, card.stateId, to.columnId)
    );
  };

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
