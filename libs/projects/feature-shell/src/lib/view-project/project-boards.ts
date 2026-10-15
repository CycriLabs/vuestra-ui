import { Component, computed, inject, linkedSignal } from '@angular/core';
import { Board, BoardCardDef } from '@eam-js/components/board';
import { ApiErrorBox, NotificationBox } from '@eam-js/components/notification';
import { Select } from '@eam-js/components/select';
import { SkeletonDirective } from '@eam-js/components/skeleton';
import { translateSignal, TranslocoDirective } from '@eam-js/core/i18n';
import { KanbanBoardDto } from '@eam-js/projects/api';
import { IssueCard, IssueCardModel } from '@eam-js/projects/ui';
import {
  kanbanColumns,
  kanbanSwimlaneOf,
  kanbanSwimlanes,
} from './kanban-board-layout';
import {
  MOCK_KANBAN_ASSIGNEES,
  MOCK_KANBAN_BOARDS,
  MOCK_KANBAN_ISSUES,
  MOCK_KANBAN_WORKFLOW,
} from './kanban-board-mock';
import { ViewProjectStore } from './view-project-store';

interface KanbanCard {
  readonly id: string;
  readonly stateId: string;
  readonly swimlaneId: string | null;
  readonly issue: IssueCardModel;
}

/**
 * Kanban boards of the project. Shows mock data until the boards are attached
 * to the API.
 */
@Component({
  selector: 'project-boards',
  imports: [
    TranslocoDirective,
    ApiErrorBox,
    Board,
    BoardCardDef,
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
      } @else if (projectQuery.isSuccess()) {
        <vx-notification-box class="mb-2" type="info">
          {{ t('sampleData') }}
        </vx-notification-box>

        <div class="mb-2 flex items-center justify-end gap-2">
          <vx-select
            bindLabel="name"
            bindValue="id"
            class="w-64"
            [ariaLabel]="t('board')"
            [clearable]="false"
            [items]="boards"
            [placeholder]="t('selectBoard')"
            [(value)]="selectedBoardId"
          />
        </div>

        @if (board()) {
          <vx-board
            class="min-h-0 flex-1"
            disabled
            [columnOf]="stateOf"
            [columns]="columns()"
            [items]="cards()"
            [swimlaneOf]="swimlaneOf"
            [swimlanes]="swimlanes()"
            [trackBy]="idOf"
          >
            <ng-template let-card vxBoardCard>
              <issue-card [issue]="card.issue" />
            </ng-template>
          </vx-board>
        }
      }
    </ng-container>
  `,
  host: {
    class: 'flex flex-col h-full',
  },
})
export class ProjectBoards {
  private readonly store = inject(ViewProjectStore);

  protected readonly projectQuery = this.store.projectQuery;

  protected readonly boards: KanbanBoardDto[] = MOCK_KANBAN_BOARDS;

  protected readonly selectedBoardId = linkedSignal<string | null>(
    () => this.boards[0]?.id ?? null
  );

  protected readonly board = computed(() =>
    this.boards.find(board => board.id === this.selectedBoardId())
  );

  protected readonly columns = computed(() => {
    const board = this.board();
    return board ? kanbanColumns(board, MOCK_KANBAN_WORKFLOW) : [];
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
    if (!board || !slug) {
      return [];
    }

    return MOCK_KANBAN_ISSUES.map(issue => ({
      id: issue.id,
      stateId: issue.workflowStateId,
      swimlaneId: kanbanSwimlaneOf(board, issue.swimlaneId),
      issue: {
        businessId: issue.businessId,
        title: issue.title,
        type: issue.type,
        priority: issue.priority,
        estimation: issue.estimation,
        project: { slug },
        assignee: issue.assignee
          ? { name: MOCK_KANBAN_ASSIGNEES[issue.assignee] ?? issue.assignee }
          : undefined,
      },
    }));
  });

  protected readonly stateOf = (card: KanbanCard) => card.stateId;
  protected readonly swimlaneOf = (card: KanbanCard) => card.swimlaneId;
  protected readonly idOf = (card: KanbanCard) => card.id;
}
