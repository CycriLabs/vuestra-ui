import {
  HttpTestingController,
  TestRequest,
} from '@angular/common/http/testing';
import { signal, Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PermissionsService } from '@vuestra/access/data-access';
import { BoardMove } from '@vuestra/pro/board';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { Dialog } from '@vuestra/components/dialog';
import { ToastService } from '@vuestra/components/toast';
import { QueryClient } from '@vuestra/core/http';
import {
  expectRequest,
  provideHttpTesting,
  QUERY_TIMEOUT,
  settleFixture,
} from '@vuestra/core/http/testing';
import { I18N_SCOPE, TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { IssueDto, SprintDto, WorkflowDto } from '@vuestra/projects/api';
import { of } from 'rxjs';
import en from '../../i18n/en.json';
import { CompleteSprintDialogData } from '../dialogs/sprint-dialogs/complete-sprint-dialog';
import { SprintDialogData } from '../dialogs/sprint-dialogs/sprint-dialog';
import { StartSprintDialogData } from '../dialogs/sprint-dialogs/start-sprint-dialog';
import { ProjectBacklog } from './project-backlog';
import { ProjectSprintBoard } from './project-sprint-board';
import { BacklogMove, ScrumIssue } from './scrum-layout';
import { ViewProjectStore } from './view-project-store';

const API = 'https://api.cycrilabs.com/api/business';
const SPRINTS_URL = `${API}/query/projects/eam/sprints?state=PLANNED&state=ACTIVE`;
const SPRINT_ISSUES_URL = `${API}/query/projects/eam/issues?$sort=rank,asc&$top=1000&sprint=s-planned&sprint=s-active`;
const BACKLOG_URL = `${API}/query/projects/eam/issues?$sort=rank,asc&$top=1000&backlog=true&category=TODO&category=IN_PROGRESS`;
const WORKFLOW_URL = `${API}/query/projects/workflows/wf-1`;
const ASSIGNEES_URL = `${API}/query/projects/eam/assignees`;
const SPRINTS_COMMAND_URL = `${API}/command/projects/eam/sprints`;
const issueCommandUrl = (businessId: string) =>
  `${API}/command/projects/eam/issues/${businessId}`;

const base = {
  creator: 'alice',
  created: '2026-10-01T08:00:00Z',
  updated: '2026-10-01T08:00:00Z',
};

const sprint = (
  id: string,
  name: string,
  state: SprintDto['state']
): SprintDto => ({ ...base, id, name, state, projectId: 'p-1' });

const ACTIVE = {
  ...sprint('s-active', 'Sprint 1', 'ACTIVE'),
  startDate: '2026-10-19',
  endDate: '2026-10-30',
};
const PLANNED = sprint('s-planned', 'Sprint 2', 'PLANNED');

const issue = (
  businessId: string,
  rank: string,
  details: Partial<IssueDto> = {}
) =>
  ({
    ...base,
    id: businessId.toLowerCase(),
    businessId,
    title: businessId,
    type: 'STORY',
    priority: 'NORMAL',
    rank,
    workflowStateId: 'todo',
    ...details,
  }) as IssueDto;

const SPRINT_ISSUES = [
  issue('EAM-1', 'a0', {
    sprintId: 's-active',
    estimation: 60,
    workflowStateId: 'done',
    assignee: 'p-1',
  }),
  issue('EAM-2', 'a2', { sprintId: 's-active', estimation: 30 }),
  issue('EAM-3', 'a3', { sprintId: 's-planned', estimation: 15 }),
];
const BACKLOG_ISSUES = [issue('EAM-4', 'a1'), issue('EAM-5', 'a4')];

const WORKFLOW: WorkflowDto = {
  ...base,
  id: 'wf-1',
  name: 'Development',
  standard: false,
  states: [
    { ...base, id: 'todo', name: 'To Do', position: 0, category: 'TODO' },
    { ...base, id: 'done', name: 'Done', position: 1, category: 'DONE' },
  ],
  transitions: [
    { ...base, name: 'Finish', fromStateId: 'todo', toStateId: 'done' },
  ],
};

const collection = <T>(data: T[]) => ({
  data,
  meta: { count: data.length, filterCount: data.length, totalCount: 0 },
});

describe('Scrum views', () => {
  let fixture: ComponentFixture<unknown>;
  let element: HTMLElement;
  let httpController: HttpTestingController;
  let toastError: ReturnType<typeof vi.fn>;
  let openDialog: ReturnType<typeof vi.fn>;
  let confirm: ReturnType<typeof vi.fn>;

  const project = signal<{
    slug: string;
    workflowId?: string;
    scrumEnabled: boolean;
  }>({ slug: 'eam', workflowId: 'wf-1', scrumEnabled: true });
  const projectQuery = {
    isError: signal(false),
    isLoading: signal(false),
    isSuccess: signal(true),
    data: project,
  };

  const text = () => element.textContent?.replace(/\s+/g, ' ') ?? '';
  const sectionCards = () =>
    Array.from(element.querySelectorAll('backlog-sections section')).map(
      section =>
        Array.from(section.querySelectorAll('backlog-issue-row > a')).map(
          link => link.getAttribute('href')?.split('/').pop()
        )
    );
  const button = (label: string) =>
    Array.from(element.querySelectorAll('button')).find(
      b =>
        b.textContent?.trim().endsWith(label) ||
        b.getAttribute('aria-label') === label
    ) as HTMLButtonElement;
  /** Opens the menu of the trigger and returns its item with the label. */
  async function menuItem(trigger: string, label: string) {
    button(trigger).click();
    await fixture.whenStable();
    return Array.from(
      document.querySelectorAll<HTMLElement>('[vxmenuitem]')
    ).find(item => item.textContent?.trim().endsWith(label)) as HTMLElement;
  }
  const dialogData = <T>() => openDialog.mock.calls.at(-1)?.[1].data as T;

  async function flush(
    method: string,
    url: string,
    body: Parameters<TestRequest['flush']>[0],
    options?: Parameters<TestRequest['flush']>[1]
  ) {
    const request = await expectRequest({ method, url });
    request.flush(body, options);
    return request;
  }

  function create(component: Type<unknown>) {
    fixture = TestBed.createComponent(component);
    element = fixture.nativeElement;
    // whenStable() would wait for the queries, whose requests the tests flush
    fixture.detectChanges();
  }

  async function load(component: Type<unknown>) {
    create(component);
    await flush('GET', SPRINTS_URL, collection([PLANNED, ACTIVE]));
    await flush('GET', WORKFLOW_URL, WORKFLOW);
    await flush('GET', ASSIGNEES_URL, {
      data: [{ id: 'p-1', firstName: 'Anna', lastName: 'Schmidt' }],
      meta: {},
    });
    await flush('GET', BACKLOG_URL, collection(BACKLOG_ISSUES));
    await flush('GET', SPRINT_ISSUES_URL, collection(SPRINT_ISSUES));
    await settleFixture(fixture);
  }

  /**
   * Answers the reloads of the lists after a change until all queries have
   * settled; the reloads of sprints and issues may overlap.
   */
  async function flushReload(sprints = [PLANNED, ACTIVE]) {
    const queryClient = TestBed.inject(QueryClient);
    await vi.waitFor(
      () => {
        for (const request of httpController.match(r => r.method === 'GET')) {
          const url = request.request.urlWithParams;
          if (url.startsWith(`${API}/query/projects/eam/sprints`)) {
            request.flush(collection(sprints));
          } else if (url.includes('backlog=true')) {
            request.flush(collection(BACKLOG_ISSUES));
          } else {
            request.flush(collection(SPRINT_ISSUES));
          }
        }
        if (queryClient.isFetching() + queryClient.isMutating() > 0) {
          throw new Error('queries or mutations are still running');
        }
      },
      { timeout: QUERY_TIMEOUT }
    );
    await fixture.whenStable();
  }

  beforeEach(async () => {
    project.set({ slug: 'eam', workflowId: 'wf-1', scrumEnabled: true });
    toastError = vi.fn();
    openDialog = vi.fn();
    confirm = vi.fn(() => of(true));

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {}, 'projects/en': en },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
      providers: [
        provideHttpTesting(),
        { provide: PermissionsService, useValue: { has: () => true } },
        provideRouter([]),
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
        // The project routes provide the `projects` scope.
        { provide: I18N_SCOPE, useValue: 'projects', multi: true },
        {
          provide: ViewProjectStore,
          useValue: { projectQuery } as unknown as ViewProjectStore,
        },
        {
          provide: ToastService,
          useValue: { error: toastError, success: vi.fn() },
        },
        { provide: Dialog, useValue: { open: openDialog, openDialogs: [] } },
        { provide: ConfirmationService, useValue: { open: confirm } },
      ],
    }).compileComponents();

    httpController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpController.verify());

  describe('ProjectBacklog', () => {
    const component = () =>
      fixture.componentInstance as {
        store: { moveIssue(move: BacklogMove): void };
      };
    const backlogIssue = (businessId: string) =>
      [...SPRINT_ISSUES, ...BACKLOG_ISSUES].find(
        issue => issue.businessId === businessId
      ) as ScrumIssue;

    it('asks to enable Scrum for other projects', async () => {
      project.set({ slug: 'eam', workflowId: 'wf-1', scrumEnabled: false });
      create(ProjectBacklog);

      expect(text()).toContain('Scrum is not enabled for the project.');
    });

    describe('loaded', () => {
      beforeEach(() => load(ProjectBacklog));

      it('shows the active and planned sprints above the open backlog issues', () => {
        expect(
          Array.from(
            element.querySelectorAll(
              'backlog-section-header button[aria-expanded]'
            )
          ).map(header => header.textContent?.replace(/\s+/g, ' ').trim())
        ).toContain('expand_more Sprint 1');
        expect(sectionCards()).toEqual([
          ['EAM-1', 'EAM-2'],
          ['EAM-3'],
          ['EAM-4', 'EAM-5'],
        ]);
      });

      it('plans and ranks a moved issue and shows the move right away', async () => {
        component().store.moveIssue({
          issue: backlogIssue('EAM-4'),
          from: null,
          to: 's-active',
          rank: { after: 'EAM-2' },
        });
        fixture.detectChanges();

        expect(sectionCards()[0]).toEqual(['EAM-1', 'EAM-2', 'EAM-4']);
        const update = await flush('POST', issueCommandUrl('EAM-4'), null);
        expect(update.request.body.data).toEqual({ sprintId: 's-active' });
        const rank = await flush(
          'POST',
          `${issueCommandUrl('EAM-4')}/rank`,
          null
        );
        expect(rank.request.body.data).toEqual({ after: 'EAM-2' });
        await flushReload();
      });

      it('only ranks an issue moved within its sprint', async () => {
        component().store.moveIssue({
          issue: backlogIssue('EAM-2'),
          from: 's-active',
          to: 's-active',
          rank: { before: 'EAM-1' },
        });

        const rank = await flush(
          'POST',
          `${issueCommandUrl('EAM-2')}/rank`,
          null
        );
        expect(rank.request.body.data).toEqual({ before: 'EAM-1' });
        httpController.expectNone(issueCommandUrl('EAM-2'));
        await flushReload();
      });

      it('moves an issue into the backlog with an empty sprint', async () => {
        component().store.moveIssue({
          issue: backlogIssue('EAM-3'),
          from: 's-planned',
          to: null,
          rank: { before: 'EAM-5' },
        });

        const update = await flush('POST', issueCommandUrl('EAM-3'), null);
        expect(update.request.body.data).toEqual({ sprintId: '' });
        await flush('POST', `${issueCommandUrl('EAM-3')}/rank`, null);
        await flushReload();
      });

      it('shows the loaded issues and the error if a move fails', async () => {
        component().store.moveIssue({
          issue: backlogIssue('EAM-4'),
          from: null,
          to: 's-planned',
          rank: null,
        });
        fixture.detectChanges();
        expect(sectionCards()[1]).toEqual(['EAM-4', 'EAM-3']);

        await flush(
          'POST',
          issueCommandUrl('EAM-4'),
          { data: { code: 'VALIDATION_ERROR', message: 'Sprint completed' } },
          { status: 400, statusText: 'Bad Request' }
        );
        await flushReload();

        expect(sectionCards()[1]).toEqual(['EAM-3']);
        expect(toastError).toHaveBeenCalled();
      });

      it('creates a sprint with the sprint dialog', async () => {
        button('Create sprint').click();
        const saved = dialogData<SprintDialogData>().save({
          name: 'Sprint 3',
          goal: '',
          startDate: '',
          endDate: '',
        });

        const request = await flush('POST', SPRINTS_COMMAND_URL, {
          data: sprint('s-3', 'Sprint 3', 'PLANNED'),
        });
        expect(request.request.body.data).toEqual({ name: 'Sprint 3' });
        await flushReload();
        await saved;
      });

      it('edits a sprint with the sprint dialog', async () => {
        (await menuItem('Actions of Sprint 2', 'Edit')).click();
        expect(dialogData<SprintDialogData>().sprint).toEqual(PLANNED);
        const saved = dialogData<SprintDialogData>().save({
          name: 'Sprint 2b',
          goal: '',
          startDate: '',
          endDate: '',
        });

        const request = await flush(
          'POST',
          `${SPRINTS_COMMAND_URL}/s-planned`,
          null
        );
        expect(request.request.body.data).toEqual({
          name: 'Sprint 2b',
          goal: '',
        });
        await flushReload();
        await saved;
      });

      it('starts planned sprints only while no sprint is active', () => {
        const start = Array.from(element.querySelectorAll('button')).find(b =>
          b.textContent?.includes('Start')
        );

        expect(start?.disabled).toBe(true);
      });

      it('completes the active sprint with its done and unfinished issues', async () => {
        button('Complete sprint').click();
        const data = dialogData<CompleteSprintDialogData>();

        expect(data.done).toEqual({ issues: 1, estimation: 60 });
        expect(data.unfinished).toEqual({ issues: 1, estimation: 30 });
        expect(data.plannedSprints).toEqual([PLANNED]);

        const completed = data.complete({ targetSprintId: 's-planned' });
        const request = await flush(
          'POST',
          `${SPRINTS_COMMAND_URL}/s-active/complete`,
          { data: {} }
        );
        expect(request.request.body.data).toEqual({
          targetSprintId: 's-planned',
        });
        await flushReload([PLANNED]);
        await completed;
      });

      it('deletes a planned sprint after confirmation', async () => {
        (await menuItem('Actions of Sprint 2', 'Delete')).click();

        await flush('DELETE', `${SPRINTS_COMMAND_URL}/s-planned`, null);
        expect(confirm).toHaveBeenCalled();
        await flushReload([ACTIVE]);
      });
    });

    it('starts a planned sprint with its issues', async () => {
      create(ProjectBacklog);
      await flush('GET', SPRINTS_URL, collection([PLANNED]));
      await flush('GET', WORKFLOW_URL, WORKFLOW);
      await flush('GET', ASSIGNEES_URL, { data: [], meta: {} });
      await flush('GET', BACKLOG_URL, collection(BACKLOG_ISSUES));
      await flush(
        'GET',
        `${API}/query/projects/eam/issues?$sort=rank,asc&$top=1000&sprint=s-planned`,
        collection([SPRINT_ISSUES[2]])
      );
      await settleFixture(fixture);

      button('Start').click();
      const data = dialogData<StartSprintDialogData>();
      expect(data.issues).toEqual({ issues: 1, estimation: 15 });

      const started = data.start({
        startDate: '2026-11-02',
        endDate: '2026-11-13',
        goal: '',
      });
      const request = await flush(
        'POST',
        `${SPRINTS_COMMAND_URL}/s-planned/start`,
        { data: { ...PLANNED, state: 'ACTIVE' } }
      );
      expect(request.request.body.data).toEqual({
        startDate: '2026-11-02',
        endDate: '2026-11-13',
        goal: '',
      });
      await flushReload([{ ...PLANNED, state: 'ACTIVE' }]);
      await started;
    });
  });

  describe('ProjectSprintBoard', () => {
    const component = () =>
      fixture.componentInstance as {
        onMoved(move: BoardMove<ScrumIssue>): void;
      };
    const move = (
      businessId: string,
      to: string,
      revert = vi.fn()
    ): BoardMove<ScrumIssue> => {
      const item = SPRINT_ISSUES.find(
        issue => issue.businessId === businessId
      ) as ScrumIssue;
      return {
        item,
        from: { columnId: item.workflowStateId ?? '', swimlaneId: null },
        to: { columnId: to, swimlaneId: null },
        index: 0,
        previousIndex: 0,
        revert,
      };
    };

    beforeEach(() => load(ProjectSprintBoard));

    it('shows the issues of the active sprint by workflow state', () => {
      expect(text()).toContain('Sprint 1');
      expect(text()).toContain('1h / 1h 30m');
      expect(
        Array.from(element.querySelectorAll('[role="columnheader"]')).map(
          header => header.textContent?.replace(/\s+/g, ' ').trim()
        )
      ).toEqual(['To Do 1', 'Done 1']);
    });

    it('changes the workflow state of a moved issue', async () => {
      component().onMoved(move('EAM-2', 'done'));

      const request = await flush('POST', issueCommandUrl('EAM-2'), null);
      expect(request.request.body.data).toEqual({ workflowStateId: 'done' });
      await flushReload();
      expect(toastError).not.toHaveBeenCalled();
    });

    it('reverts a move that fails', async () => {
      const revert = vi.fn();
      component().onMoved(move('EAM-2', 'done', revert));

      await flush(
        'POST',
        issueCommandUrl('EAM-2'),
        { data: { code: 'VALIDATION_ERROR', message: 'Invalid transition' } },
        { status: 400, statusText: 'Bad Request' }
      );
      await flushReload();

      expect(revert).toHaveBeenCalled();
      expect(toastError).toHaveBeenCalled();
    });

    it('opens the complete dialog for the active sprint', () => {
      button('Complete sprint').click();

      expect(dialogData<CompleteSprintDialogData>().sprint).toEqual(ACTIVE);
    });
  });
});
