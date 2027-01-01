import { computed, inject, Injector } from '@angular/core';
import { createPayload } from '@vuestra/backend/api';
import { Dialog } from '@vuestra/components/dialog';
import { ToastService } from '@vuestra/components/toast';
import {
  ApiError,
  injectMutation,
  injectQuery,
  QueryClient,
} from '@vuestra/core/http';
import { IssueDto, KanbanBoardDto } from '@vuestra/projects/api';
import {
  PROJECT_ISSUES_KEYS,
  PROJECT_KANBAN_BOARDS_KEYS,
  ProjectIssuesApiService,
  ProjectKanbanBoardsApiService,
  PROJECTS_KEYS,
  ProjectsApiService,
  ProjectsRepository,
} from '@vuestra/projects/data-access';
import { linkedQueryParam } from '@vuestra/utilities/inject';
import { lastValueFrom } from 'rxjs';
import {
  KanbanBoardSettingsDialog,
  KanbanBoardSettingsDialogData,
} from '../dialogs/kanban-board-settings/kanban-board-settings-dialog';
import {
  KanbanBoardSettings,
  toBoardSettings,
  toCreateBoard,
  toUpdateBoard,
} from '../dialogs/kanban-board-settings/kanban-board-settings-model';
import { ViewProjectStore } from './view-project-store';

/** Move of an issue into another workflow state. */
export interface IssueMove {
  issue: Pick<IssueDto, 'businessId'>;
  workflowStateId: string;
}

/**
 * Kanban boards of the project with the issues of the selected board.
 */
export class ProjectBoardsStore {
  private readonly injector = inject(Injector);
  private readonly queryClient = inject(QueryClient);
  private readonly dialogService = inject(Dialog);
  private readonly toastService = inject(ToastService);
  private readonly boardsApiService = inject(ProjectKanbanBoardsApiService);
  private readonly projectIssuesApiService = inject(ProjectIssuesApiService);
  private readonly projectsApiService = inject(ProjectsApiService);
  private readonly projectsRepository = inject(ProjectsRepository);

  readonly projectQuery = inject(ViewProjectStore).projectQuery;

  private readonly projectSlug = computed(
    () => this.projectQuery.data()?.slug ?? ''
  );
  /** Boards use the workflow of their project; without one, there are none. */
  readonly workflowId = computed(() => this.projectQuery.data()?.workflowId);
  private readonly enabled = computed(
    () => !!this.projectSlug() && !!this.workflowId()
  );

  readonly boardsQuery = injectQuery(() => ({
    queryKey: PROJECT_KANBAN_BOARDS_KEYS.boards(this.projectSlug()),
    queryFn: () =>
      lastValueFrom(this.boardsApiService.read(this.projectSlug())),
    enabled: this.enabled(),
  }));

  readonly boards = computed(() => this.boardsQuery.data()?.data ?? []);

  readonly workflowQuery = injectQuery(() =>
    this.projectsRepository.workflow(this.workflowId() ?? '')
  );

  private readonly boardParam = linkedQueryParam('board');

  /** The board of the URL, or the first one if it is missing or unknown. */
  readonly board = computed<KanbanBoardDto | undefined>(
    () =>
      this.boards().find(board => board.id === this.boardParam()) ??
      this.boards()[0]
  );
  readonly selectedBoardId = computed(() => this.board()?.id ?? null);

  readonly issuesQuery = injectQuery(() => ({
    queryKey: PROJECT_KANBAN_BOARDS_KEYS.issues(
      this.projectSlug(),
      this.selectedBoardId() ?? ''
    ),
    queryFn: () =>
      lastValueFrom(
        this.boardsApiService.readIssues(
          this.projectSlug(),
          this.selectedBoardId() ?? ''
        )
      ),
    enabled: this.enabled() && !!this.selectedBoardId(),
  }));

  /** Members of the project, to show the assignees of the issues. */
  readonly assigneesQuery = injectQuery(() => ({
    queryKey: [...PROJECTS_KEYS.projectTeam(this.projectSlug()), 'all'],
    queryFn: () =>
      lastValueFrom(
        this.projectsApiService.getProjectAssignees(this.projectSlug())
      ),
    staleTime: 5 * 60 * 1000, // 5 minutes
    enabled: this.enabled(),
  }));

  /** Display names of the assignees by person ID. */
  readonly assigneeNames = computed(
    () =>
      new Map(
        (this.assigneesQuery.data()?.data ?? []).map(person => [
          person.id,
          [person.firstName, person.lastName].filter(Boolean).join(' '),
        ])
      )
  );

  /**
   * Moves an issue into another workflow state. Settles once the board is
   * reloaded, which shows the issue in its actual state also if the move
   * failed, e.g. because the issue was moved meanwhile.
   */
  readonly moveIssueMutation = injectMutation(() => ({
    mutationFn: ({ issue, workflowStateId }: IssueMove) =>
      lastValueFrom(
        this.projectIssuesApiService.update(
          this.projectSlug(),
          issue.businessId,
          createPayload({ workflowStateId })
        )
      ),
    onSettled: (_: unknown, __: ApiError | null, { issue }: IssueMove) =>
      Promise.all([
        this.queryClient.invalidateQueries({
          queryKey: PROJECT_ISSUES_KEYS.issue(
            this.projectSlug(),
            issue.businessId
          ),
        }),
        this.queryClient.invalidateQueries({
          queryKey: PROJECT_KANBAN_BOARDS_KEYS.boards(this.projectSlug()),
        }),
      ]),
    onError: (error: ApiError) => {
      this.toastService.error({
        title: 'projects.notifications.issueMoved.errorTitle',
        message: error.message,
      });
    },
  }));

  selectBoard(id: string) {
    this.boardParam.set(id);
  }

  /**
   * Opens the settings dialog to create a board, or to edit the given one, and
   * selects the saved board.
   */
  openSettingsDialog(board?: KanbanBoardDto) {
    const workflowId = this.workflowId();
    const workflow = this.workflowQuery.data();
    if (!workflowId || !workflow || this.dialogService.openDialogs.length > 0) {
      return;
    }

    const data: KanbanBoardSettingsDialogData = {
      states: workflow.states,
      board: board ? toBoardSettings(board) : null,
      save: settings =>
        board
          ? this.updateBoard(board.id, settings)
          : this.createBoard(settings, workflowId),
    };
    this.dialogService.open(KanbanBoardSettingsDialog, {
      injector: this.injector,
      data,
    });
  }

  private async createBoard(settings: KanbanBoardSettings, workflowId: string) {
    const board = await lastValueFrom(
      this.boardsApiService.create(
        this.projectSlug(),
        createPayload(toCreateBoard(settings, workflowId))
      )
    );
    await this.refreshBoards();
    this.selectBoard(board.id);
  }

  private async updateBoard(boardId: string, settings: KanbanBoardSettings) {
    await lastValueFrom(
      this.boardsApiService.update(
        this.projectSlug(),
        boardId,
        createPayload(toUpdateBoard(settings))
      )
    );
    await this.refreshBoards();
  }

  /** Reloads the boards and the issues of the selected board. */
  private refreshBoards() {
    return this.queryClient.invalidateQueries({
      queryKey: PROJECT_KANBAN_BOARDS_KEYS.boards(this.projectSlug()),
    });
  }
}
