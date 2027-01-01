import {
  HttpTestingController,
  TestRequest,
} from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { BoardCell, BoardMove } from '@vuestra/pro/board';
import { Dialog } from '@vuestra/components/dialog';
import { ToastService } from '@vuestra/components/toast';
import {
  expectRequest,
  provideHttpTesting,
  settleFixture,
} from '@vuestra/core/http/testing';
import { I18N_SCOPE, TranslocoTestingModule } from '@vuestra/core/i18n';
import {
  IssueDto,
  KanbanBoardDto,
  KanbanBoardIssuesDto,
  WorkflowDto,
} from '@vuestra/projects/api';
import { KanbanBoardSettingsDialogData } from '../dialogs/kanban-board-settings/kanban-board-settings-dialog';
import { KanbanBoardSettings } from '../dialogs/kanban-board-settings/kanban-board-settings-model';
import { ProjectBoards } from './project-boards';
import { ViewProjectStore } from './view-project-store';

const API = 'https://api.cycrilabs.com/api/business';
const BOARDS_URL = `${API}/query/projects/eam/kanban-boards`;
const BOARDS_COMMAND_URL = `${API}/command/projects/eam/kanban-boards`;
const WORKFLOW_URL = `${API}/query/projects/workflows/wf-1`;
const ASSIGNEES_URL = `${API}/query/projects/eam/assignees`;
const issuesUrl = (boardId: string) => `${BOARDS_URL}/${boardId}/issues`;

const base = {
  creator: 'alice',
  created: '2026-10-01T08:00:00Z',
  updated: '2026-10-01T08:00:00Z',
};

const state = (id: string, name: string, position: number) => ({
  ...base,
  id,
  name,
  position,
  category: 'TODO' as const,
});

const WORKFLOW: WorkflowDto = {
  ...base,
  id: 'wf-1',
  name: 'Development',
  standard: false,
  states: [
    state('done', 'Done', 3),
    state('backlog', 'Backlog', 0),
    state('todo', 'To Do', 1),
    state('doing', 'In Progress', 2),
  ],
  transitions: [
    { ...base, name: 'Start', fromStateId: 'todo', toStateId: 'doing' },
    { ...base, name: 'Stop', fromStateId: 'doing', toStateId: 'todo' },
    { ...base, name: 'Finish', fromStateId: 'doing', toStateId: 'done' },
  ],
};

const TEAM_BOARD: KanbanBoardDto = {
  ...base,
  id: 'board-1',
  name: 'Team Board',
  workflowId: 'wf-1',
  projectId: 'project-1',
  filterString: 'assignee:alice',
  visibleStateIds: ['todo', 'doing', 'done'],
  columnSettings: [{ stateId: 'doing', wipLimit: 2 }],
  swimlanes: [
    { ...base, id: 'lane-bugs', name: 'Bugs', filterString: 'type:BUG' },
  ],
};

const ALL_BOARD: KanbanBoardDto = {
  ...base,
  id: 'board-2',
  name: 'Whole Workflow',
  workflowId: 'wf-1',
  projectId: 'project-1',
};

const issue = (businessId: string, extra: Partial<IssueDto> = {}) =>
  ({
    ...base,
    id: businessId.toLowerCase(),
    businessId,
    title: `Issue ${businessId}`,
    type: 'FEATURE',
    priority: 'NORMAL',
    ...extra,
  }) as IssueDto;

const TEAM_ISSUES: KanbanBoardIssuesDto = {
  swimlanes: [
    {
      swimlaneId: 'lane-bugs',
      name: 'Bugs',
      states: [
        {
          workflowStateId: 'todo',
          issues: [issue('EAM-2', { type: 'BUG' })],
        },
        { workflowStateId: 'doing', issues: [] },
        { workflowStateId: 'done', issues: [] },
      ],
    },
    {
      swimlaneId: null,
      name: null,
      states: [
        {
          workflowStateId: 'todo',
          issues: [issue('EAM-1', { assignee: 'p-1' })],
        },
        {
          workflowStateId: 'doing',
          issues: [issue('EAM-3'), issue('EAM-4'), issue('EAM-5')],
        },
        { workflowStateId: 'done', issues: [] },
      ],
    },
  ],
};

describe('ProjectBoards', () => {
  let fixture: ComponentFixture<ProjectBoards>;
  let element: HTMLElement;
  let httpController: HttpTestingController;
  let toastError: ReturnType<typeof vi.fn>;
  let openDialog: ReturnType<typeof vi.fn>;

  const canEdit = signal(true);
  const project = signal<{ slug: string; workflowId?: string }>({
    slug: 'eam',
    workflowId: 'wf-1',
  });
  const projectQuery = {
    isError: signal(false),
    isLoading: signal(false),
    isSuccess: signal(true),
    data: project,
  };

  const component = () =>
    fixture.componentInstance as unknown as {
      canDrop: (card: Card, to: BoardCell) => boolean;
      onMoved: (move: BoardMove<Card>) => void;
      cards: () => Card[];
      board: () => KanbanBoardDto | undefined;
      selectBoard: (id: string) => void;
    };
  interface Card {
    id: string;
    stateId: string;
    swimlaneId: string | null;
    issue: { businessId: string };
  }
  const card = (businessId: string) =>
    component()
      .cards()
      .find(c => c.issue.businessId === businessId) as Card;

  const columnTitles = () =>
    Array.from(element.querySelectorAll('[role="columnheader"]')).map(
      header => {
        const title = header.cloneNode(true) as Element;
        title.querySelectorAll('button').forEach(button => button.remove());
        return title.textContent?.replace(/\s+/g, ' ').trim();
      }
    );
  const laneTitles = () =>
    Array.from(element.querySelectorAll('vp-board button[aria-expanded]')).map(
      button => button.textContent?.replace(/\s+/g, ' ').trim()
    );
  const cardIds = (cell: Element) =>
    Array.from(cell.querySelectorAll('issue-card a')).map(link =>
      link.getAttribute('href')?.split('/').pop()
    );
  const button = (label: string) =>
    Array.from(element.querySelectorAll('button')).find(b =>
      b.textContent?.trim().endsWith(label)
    ) as HTMLButtonElement;

  async function flush(
    method: string,
    url: string,
    body: Parameters<TestRequest['flush']>[0]
  ) {
    const request = await expectRequest({ method, url });
    request.flush(body);
    return request;
  }

  async function flushBoards(
    boards: KanbanBoardDto[] = [TEAM_BOARD, ALL_BOARD]
  ) {
    await flush('GET', BOARDS_URL, { data: boards, meta: {} });
  }

  async function load() {
    create();
    await flushBoards();
    await flush('GET', WORKFLOW_URL, WORKFLOW);
    await flush('GET', ASSIGNEES_URL, {
      data: [{ id: 'p-1', firstName: 'Anna', lastName: 'Schmidt' }],
      meta: {},
    });
    await flush('GET', issuesUrl('board-1'), TEAM_ISSUES);
    await settleFixture(fixture);
  }

  const move = (
    businessId: string,
    to: string,
    revert = vi.fn()
  ): BoardMove<Card> => {
    const item = card(businessId);
    return {
      item,
      from: { columnId: item.stateId, swimlaneId: item.swimlaneId },
      to: { columnId: to, swimlaneId: item.swimlaneId },
      index: 0,
      previousIndex: 0,
      revert,
    };
  };

  beforeEach(async () => {
    project.set({ slug: 'eam', workflowId: 'wf-1' });
    toastError = vi.fn();
    openDialog = vi.fn();

    await TestBed.configureTestingModule({
      imports: [
        ProjectBoards,
        TranslocoTestingModule.forRoot({
          langs: {
            en: {},
            'projects/en': {
              secViewBoards: {
                defaultSwimlane: 'Other issues',
                createBoard: 'Create board',
                editBoard: 'Edit board',
                noBoards: 'No boards',
                noWorkflow: 'No workflow',
                selectBoard: 'Select board',
                swimlanes: 'Swimlanes: {{ names }}',
                noSwimlanes: 'None',
              },
              board: {
                newIssue: 'New issue',
                noIssues: 'No issues',
                otherStates: 'Not in this workflow',
              },
            },
          },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
      providers: [
        provideHttpTesting(),
        provideRouter([]),
        // The project routes provide the `projects` scope.
        { provide: I18N_SCOPE, useValue: 'projects', multi: true },
        {
          provide: ViewProjectStore,
          useValue: {
            projectQuery,
            canEdit,
            canCreateIssues: canEdit,
          } as unknown as ViewProjectStore,
        },
        {
          provide: ToastService,
          useValue: { error: toastError, success: vi.fn() },
        },
        { provide: Dialog, useValue: { open: openDialog, openDialogs: [] } },
      ],
    }).compileComponents();

    httpController = TestBed.inject(HttpTestingController);
  });

  function create() {
    fixture = TestBed.createComponent(ProjectBoards);
    element = fixture.nativeElement;
    // whenStable() would wait for the queries, whose requests the tests flush
    fixture.detectChanges();
  }

  afterEach(() => httpController.verify());

  describe('with boards', () => {
    beforeEach(load);

    it('selects the first board', () => {
      expect(
        element.querySelector('[aria-label="Select board"]')?.textContent
      ).toContain('Team Board');
    });

    it('offers creating an issue in the first column only', () => {
      const add = Array.from(
        element.querySelectorAll<HTMLButtonElement>(
          '[role="columnheader"] button'
        )
      );
      expect(add.map(button => button.getAttribute('aria-label'))).toEqual([
        'New issue, To Do',
      ]);
    });

    it('offers no changes for a project the user can only view', async () => {
      canEdit.set(false);
      await fixture.whenStable();
      const buttons = Array.from(element.querySelectorAll('button')).map(
        button => button.textContent ?? ''
      );
      const add = element.querySelectorAll('[role="columnheader"] button');
      canEdit.set(true);

      expect(columnTitles()).toHaveLength(3);
      expect(add).toHaveLength(0);
      expect(
        buttons.some(text => /Edit board|New board|Create board/.test(text))
      ).toBe(false);
    });

    it('shows the visible workflow states in order with their WIP limits', () => {
      expect(columnTitles()).toEqual([
        'To Do 2',
        'In Progress 3 / 2',
        'Done 0',
      ]);
    });

    it('shows the swimlanes in order followed by the default lane', () => {
      expect(laneTitles()).toEqual([
        'expand_more Bugs 1',
        'expand_more Other issues 4',
      ]);
    });

    it('places the issues by swimlane and workflow state', () => {
      const lists = Array.from(
        element.querySelectorAll('vp-board [role="list"]')
      );

      expect(lists.map(cardIds)).toEqual([
        ['EAM-2'],
        [],
        [],
        ['EAM-1'],
        ['EAM-3', 'EAM-4', 'EAM-5'],
        [],
      ]);
    });

    it('links the cards to the issues and shows their assignees', () => {
      expect(element.querySelector('issue-card a')?.getAttribute('href')).toBe(
        '/projects/eam/issues/EAM-2'
      );
      expect(
        element.querySelector('issue-card [title="Anna Schmidt"]')
      ).not.toBeNull();
    });

    it('allows dropping only along the transitions of the workflow', () => {
      const todo = card('EAM-1');
      const doing = card('EAM-3');
      const lane = { swimlaneId: todo.swimlaneId };

      expect(component().canDrop(todo, { ...lane, columnId: 'doing' })).toBe(
        true
      );
      expect(component().canDrop(todo, { ...lane, columnId: 'done' })).toBe(
        false
      );
      expect(component().canDrop(doing, { ...lane, columnId: 'done' })).toBe(
        true
      );
      expect(component().canDrop(doing, { ...lane, columnId: 'todo' })).toBe(
        true
      );
    });

    it('saves the workflow state of a moved issue and reloads the board', async () => {
      const revert = vi.fn();
      component().onMoved(move('EAM-1', 'doing', revert));

      const request = await flush(
        'POST',
        `${API}/command/projects/eam/issues/EAM-1`,
        { data: 'EAM-1' }
      );
      expect(request.request.body).toEqual({
        data: { workflowStateId: 'doing' },
        metadata: {},
      });

      await flushBoards();
      await flush('GET', issuesUrl('board-1'), TEAM_ISSUES);
      await settleFixture(fixture);

      expect(revert).not.toHaveBeenCalled();
      expect(toastError).not.toHaveBeenCalled();
    });

    it('reverts a move and shows the error if saving it fails', async () => {
      const revert = vi.fn();
      component().onMoved(move('EAM-1', 'doing', revert));

      const request = await expectRequest({
        method: 'POST',
        url: `${API}/command/projects/eam/issues/EAM-1`,
      });
      request.flush(
        { message: 'Invalid state transition' },
        { status: 400, statusText: 'Bad Request' }
      );
      // the board is reloaded to show the actual state of the issue
      await flushBoards();
      await flush('GET', issuesUrl('board-1'), TEAM_ISSUES);
      await settleFixture(fixture);

      expect(revert).toHaveBeenCalled();
      expect(toastError).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'projects.notifications.issueMoved.errorTitle',
        })
      );
    });

    it('does not save moves within a column', async () => {
      component().onMoved(move('EAM-3', 'doing'));
      await settleFixture(fixture);

      httpController.expectNone({ method: 'POST' });
    });

    it('renders the selected board', async () => {
      component().selectBoard('board-2');
      await flush('GET', issuesUrl('board-2'), {
        swimlanes: [
          {
            swimlaneId: null,
            name: null,
            states: [
              { workflowStateId: 'backlog', issues: [issue('EAM-9')] },
              { workflowStateId: 'todo', issues: [] },
              { workflowStateId: 'doing', issues: [] },
              { workflowStateId: 'done', issues: [] },
            ],
          },
        ],
      });
      await settleFixture(fixture);

      expect(columnTitles()).toEqual([
        'Backlog 1',
        'To Do 0',
        'In Progress 0',
        'Done 0',
      ]);
      expect(laneTitles()).toEqual([]);
    });

    it('creates a board in the workflow of the project and selects it', async () => {
      button('Create board').click();
      const data: KanbanBoardSettingsDialogData =
        openDialog.mock.calls[0][1].data;
      expect(data.board).toBeNull();
      expect(data.states).toBe(WORKFLOW.states);

      const saved = data.save({
        name: 'Bugs',
        description: '',
        filterString: 'type:BUG',
        visibleStateIds: [],
        swimlanes: [],
        wipLimits: { doing: 3 },
      });
      const request = await flush('POST', BOARDS_COMMAND_URL, {
        data: { ...ALL_BOARD, id: 'board-3', name: 'Bugs' },
      });
      expect(request.request.body.data).toEqual({
        name: 'Bugs',
        description: '',
        workflowId: 'wf-1',
        filterString: 'type:BUG',
        visibleStateIds: [],
        columnSettings: [{ stateId: 'doing', wipLimit: 3 }],
        swimlanes: [],
      });

      await flushBoards([
        TEAM_BOARD,
        ALL_BOARD,
        { ...ALL_BOARD, id: 'board-3', name: 'Bugs' },
      ]);
      await flush('GET', issuesUrl('board-1'), TEAM_ISSUES);
      await saved;
      await flush('GET', issuesUrl('board-3'), { swimlanes: [] });
      await settleFixture(fixture);

      expect(component().board()?.id).toBe('board-3');
      expect(TestBed.inject(Router).url).toBe('/?board=board-3');
    });

    it('saves the settings of the selected board and reloads its issues', async () => {
      button('Edit board').click();
      const data: KanbanBoardSettingsDialogData =
        openDialog.mock.calls[0][1].data;
      expect(data.board).toEqual(
        expect.objectContaining({
          name: 'Team Board',
          filterString: 'assignee:alice',
          wipLimits: { doing: 2 },
        })
      );

      const saved = data.save({
        ...(data.board as KanbanBoardSettings),
        filterString: '',
        wipLimits: {},
      });
      const request = await flush(
        'POST',
        `${BOARDS_COMMAND_URL}/board-1`,
        null
      );
      expect(request.request.body.data).toEqual(
        expect.objectContaining({
          name: 'Team Board',
          filterString: '',
          columnSettings: [],
          swimlanes: [
            {
              id: 'lane-bugs',
              name: 'Bugs',
              filterString: 'type:BUG',
              position: 0,
            },
          ],
        })
      );

      await flushBoards();
      await flush('GET', issuesUrl('board-1'), TEAM_ISSUES);
      await saved;
      await settleFixture(fixture);
    });

    it('rejects saving settings the API refuses', async () => {
      button('Edit board').click();
      const data: KanbanBoardSettingsDialogData =
        openDialog.mock.calls[0][1].data;

      const saved = data.save(data.board as KanbanBoardSettings);
      const result = expect(saved).rejects.toMatchObject({ status: 400 });
      const request = await expectRequest({
        method: 'POST',
        url: `${BOARDS_COMMAND_URL}/board-1`,
      });
      request.flush(
        { message: 'Invalid swimlane filter' },
        { status: 400, statusText: 'Bad Request' }
      );

      await result;
    });
  });

  it.each([
    ['board-2', 'Whole Workflow', 'board-2'],
    ['unknown', 'Team Board', 'board-1'],
  ])('shows for the board %s of the URL the %s', async (param, name, id) => {
    await TestBed.inject(Router).navigateByUrl(`/?board=${param}`);
    create();
    await flushBoards();
    await flush('GET', WORKFLOW_URL, WORKFLOW);
    await flush('GET', ASSIGNEES_URL, { data: [], meta: {} });
    await flush('GET', issuesUrl(id), { swimlanes: [] });
    await settleFixture(fixture);

    expect(
      element.querySelector('[aria-label="Select board"]')?.textContent
    ).toContain(name);
  });

  it('asks for a workflow if the project has none', async () => {
    project.set({ slug: 'eam' });
    create();
    await settleFixture(fixture);

    expect(element.textContent).toContain('No workflow');
    expect(element.querySelector('vp-board')).toBeNull();
  });

  it('offers to create a board if the project has none', async () => {
    create();
    await flushBoards([]);
    await flush('GET', WORKFLOW_URL, WORKFLOW);
    await flush('GET', ASSIGNEES_URL, { data: [], meta: {} });
    await settleFixture(fixture);

    expect(element.textContent).toContain('No boards');
    expect(button('Create board')).toBeDefined();
    expect(element.querySelector('vx-select')).toBeNull();
  });

  it('shows the error if the issues of a board cannot be loaded', async () => {
    create();
    await flushBoards();
    await flush('GET', WORKFLOW_URL, WORKFLOW);
    await flush('GET', ASSIGNEES_URL, { data: [], meta: {} });
    const request = await expectRequest(issuesUrl('board-1'));
    request.flush(
      { message: 'Invalid swimlane filter' },
      { status: 400, statusText: 'Bad Request' }
    );
    await settleFixture(fixture);

    expect(element.querySelector('vx-api-error-box')).not.toBeNull();
    expect(element.querySelector('vp-board')).toBeNull();
  });
});
