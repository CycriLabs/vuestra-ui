import {
  HttpTestingController,
  TestRequest,
} from '@angular/common/http/testing';
import { signal, Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Permission } from '@vuestra/access/api';
import { Dialog } from '@vuestra/components/dialog';
import { ToastService } from '@vuestra/components/toast';
import { QueryClient } from '@vuestra/core/http';
import { provideHttpTesting, QUERY_TIMEOUT } from '@vuestra/core/http/testing';
import { I18N_SCOPE, TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { BoardMove } from '@vuestra/pro/board';
import { IssueDto, WorkflowDto } from '@vuestra/projects/api';
import en from '../../i18n/en.json';
import { ProjectBoards } from './project-boards';
import { ProjectSprintBoard } from './project-sprint-board';
import { ViewProjectStore } from './view-project-store';

const API = 'https://api.cycrilabs.com/api/business';
const PROJECT_URL = `${API}/query/projects/eam`;

const base = {
  creator: 'p-1',
  created: '2026-10-01T08:00:00Z',
  updated: '2026-10-01T08:00:00Z',
};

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

const collection = (data: unknown[]) => ({
  data,
  meta: { count: data.length, filterCount: data.length, totalCount: 0 },
});

interface MovingBoard {
  onMoved(move: BoardMove<unknown>): void;
}

describe.each<[string, Type<unknown>]>([
  ['kanban board', ProjectBoards],
  ['sprint board', ProjectSprintBoard],
])('IssueSidebar on the %s', (_, board) => {
  let fixture: ComponentFixture<unknown>;
  let element: HTMLElement;
  let httpController: HttpTestingController;
  let router: Router;
  let issues: IssueDto[];
  let permission: Permission;
  let failing: boolean;
  let commands: TestRequest[];
  let issueSidebarOpen: ReturnType<typeof signal<boolean>>;
  const openDialogs: unknown[] = [];

  const sidebar = () =>
    element.querySelector<HTMLElement>('issue-sidebar section');
  const text = () => sidebar()?.textContent?.replace(/\s+/g, ' ') ?? '';
  const card = (key: string) =>
    element.querySelector<HTMLElement>(
      `issue-card a[href="/projects/eam/issues/${key}"]`
    ) as HTMLElement;
  const column = (key: string) =>
    card(key).closest('[role="list"]')?.getAttribute('aria-label');
  const button = (label: string) =>
    Array.from(sidebar()?.querySelectorAll('button') ?? []).find(
      b =>
        b.getAttribute('aria-label') === label ||
        b.textContent?.trim().endsWith(label)
    ) as HTMLButtonElement;
  const press = (target: EventTarget, key = 'Escape') =>
    target.dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
    );

  function answer(request: TestRequest) {
    const url = request.request.urlWithParams;
    const key = /\/issues\/([^/?]+)$/.exec(url)?.[1];
    if (request.request.method === 'POST') {
      commands.push(request);
      issues = issues.map(issue => {
        if (issue.businessId !== key) {
          return issue;
        }
        const changed = { ...issue, ...request.request.body.data };
        return {
          ...changed,
          workflowState: WORKFLOW.states.find(
            state => state.id === changed.workflowStateId
          ),
        };
      });
      request.flush(null);
    } else if (url === PROJECT_URL) {
      request.flush({ slug: 'eam', myPermission: permission });
    } else if (url.endsWith('/workflows/wf-1')) {
      request.flush(WORKFLOW);
    } else if (url.endsWith('/kanban-boards')) {
      const details = { ...base, workflowId: 'wf-1', projectId: 'p' };
      request.flush(
        collection([
          { ...details, id: 'board-1', name: 'Team Board' },
          { ...details, id: 'board-2', name: 'Second Board' },
        ])
      );
    } else if (/kanban-boards\/[^/]+\/issues$/.test(url)) {
      const states = WORKFLOW.states.map(({ id }) => ({
        workflowStateId: id,
        issues: issues.filter(issue => issue.workflowStateId === id),
      }));
      request.flush({ swimlanes: [{ swimlaneId: null, name: null, states }] });
    } else if (key) {
      const issue = issues.find(({ businessId }) => businessId === key);
      if (failing || !issue) {
        request.flush(
          { message: failing ? 'Server error' : 'Not found' },
          { status: failing ? 500 : 404, statusText: 'Error' }
        );
      } else {
        request.flush(issue);
      }
    } else if (url.includes('/sprints?')) {
      request.flush(
        collection([{ ...base, id: 's-1', name: 'Sprint 1', state: 'ACTIVE' }])
      );
    } else if (url.includes('/sprints/')) {
      request.flush({ ...base, id: 's-1', name: 'Sprint 1', state: 'ACTIVE' });
    } else if (url.includes('/issues?') && !url.includes('backlog=true')) {
      request.flush(collection(issues));
    } else if (/\/persons\/[^/]+$/.test(url)) {
      request.flush({ id: 'p-1', firstName: 'Anna', lastName: 'Schmidt' });
    } else {
      request.flush(collection([]));
    }
  }

  /** Answers all requests until the queries and mutations have settled. */
  async function settle() {
    const queryClient = TestBed.inject(QueryClient);
    fixture.detectChanges();
    await vi.waitFor(
      async () => {
        await new Promise(resolve => setTimeout(resolve));
        const requests = httpController.match(() => true);
        requests.filter(({ cancelled }) => !cancelled).forEach(answer);
        fixture.detectChanges();
        const running = queryClient.isFetching() + queryClient.isMutating();
        if (requests.length > 0 || running > 0) {
          throw new Error('requests are still running');
        }
      },
      { timeout: QUERY_TIMEOUT, interval: 5 }
    );
    await fixture.whenStable();
  }

  async function open(url = '/') {
    await router.navigateByUrl(url);
    fixture = TestBed.createComponent(board);
    element = fixture.nativeElement;
    // the focus needs an element of the document
    document.body.append(element);
    await settle();
  }

  async function click(key: string) {
    card(key).click();
    await settle();
  }

  // the editor loads it on demand, which can take longer than a test waits
  beforeAll(() => import('quill'), 30_000);

  beforeEach(async () => {
    permission = 'WRITE';
    failing = false;
    commands = [];
    openDialogs.length = 0;
    issueSidebarOpen = signal(false);
    issues = ['EAM-1', 'EAM-2'].map(
      businessId =>
        ({
          ...base,
          id: businessId.toLowerCase(),
          businessId,
          title: `Title of ${businessId}`,
          description: `<p>Text of ${businessId}</p>`,
          type: 'FEATURE',
          priority: 'NORMAL',
          rank: businessId,
          sprintId: 's-1',
          workflowStateId: 'todo',
          workflowState: WORKFLOW.states[0],
          project: { slug: 'eam', workflowId: 'wf-1' },
        }) as IssueDto
    );

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: { projects: en }, 'projects/en': en },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
      providers: [
        provideHttpTesting(),
        provideRouter([]),
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
        // The project routes provide the `projects` scope.
        { provide: I18N_SCOPE, useValue: 'projects', multi: true },
        {
          provide: ViewProjectStore,
          useValue: {
            projectQuery: {
              isError: signal(false),
              isLoading: signal(false),
              isSuccess: signal(true),
              data: signal({
                slug: 'eam',
                workflowId: 'wf-1',
                scrumEnabled: true,
              }),
            },
            issueSidebarOpen,
            canEdit: () => permission !== 'READ',
            canCreateIssues: () => false,
          } as unknown as ViewProjectStore,
        },
        {
          provide: ToastService,
          useValue: { error: vi.fn(), success: vi.fn() },
        },
        { provide: Dialog, useValue: { open: vi.fn(), openDialogs } },
      ],
    }).compileComponents();

    httpController = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    fixture.destroy();
    element.remove();
  });

  // longer limit: the first test also pays for the first rendering of the board
  it('opens an issue, switches to another one and closes', async () => {
    await open();
    expect(sidebar()).toBeNull();

    await click('EAM-1');
    expect(router.url).toBe('/?issue=EAM-1');
    expect(sidebar()?.getAttribute('aria-label')).toBe('Issue EAM-1');
    expect(text()).toContain('Title of EAM-1');
    await vi.waitFor(() => expect(text()).toContain('Text of EAM-1'), {
      timeout: QUERY_TIMEOUT,
    });
    expect(document.activeElement).toBe(sidebar());
    expect(issueSidebarOpen()).toBe(true);

    await click('EAM-2');
    expect(router.url).toBe('/?issue=EAM-2');
    expect(text()).toContain('Title of EAM-2');
    expect(card('EAM-2').getAttribute('aria-current')).toBe('true');

    button('Close').click();
    await settle();
    expect(router.url).toBe('/');
    expect(sidebar()).toBeNull();
    expect(document.activeElement).toBe(card('EAM-2'));
    expect(issueSidebarOpen()).toBe(false);
  }, 15_000);

  it('shows the issue of the URL and keeps the other parameters', async () => {
    await open('/?issue=EAM-2&search=EAM-1');

    expect(text()).toContain('Title of EAM-2');
    // the filter hides the card, but not the issue
    expect(card('EAM-2')).toBeNull();

    press(document.body);
    await settle();
    expect(router.url).toBe('/?search=EAM-1');
  });

  it('tells that an unknown issue does not exist and keeps the board', async () => {
    await open('/?issue=EAM-99');

    expect(text()).toContain('The issue EAM-99 does not exist');
    expect(button('Try again')).toBeUndefined();
    expect(card('EAM-1')).not.toBeNull();
    expect(router.url).toBe('/?issue=EAM-99');
  });

  it('offers to load the issue again after an error', async () => {
    failing = true;
    await open('/?issue=EAM-1');
    expect(text()).toContain('code 500');

    failing = false;
    button('Try again').click();
    await settle();
    expect(text()).toContain('Title of EAM-1');
  });

  it('shows a change of the state on the card', async () => {
    await open('/?issue=EAM-1');
    expect(column('EAM-1')).toContain('To Do');

    button('Change state from To Do').click();
    await settle();
    sidebar()?.querySelector<HTMLElement>('[role="option"]')?.click();
    await settle();

    expect(commands[0].request.body.data).toEqual({ workflowStateId: 'done' });
    expect(column('EAM-1')).toContain('Done');
  });

  it('shows the new state after the card was moved', async () => {
    await open('/?issue=EAM-1');

    (fixture.componentInstance as MovingBoard).onMoved({
      item: { ...issues[0], issue: issues[0] },
      from: { columnId: 'todo', swimlaneId: null },
      to: { columnId: 'done', swimlaneId: null },
      index: 0,
      previousIndex: 0,
      revert: vi.fn(),
    });
    await settle();

    expect(sidebar()?.querySelector('header')?.textContent).toContain('Done');
  });

  it('offers no changes without the permission', async () => {
    permission = 'READ';
    await open('/?issue=EAM-1');

    expect(text()).toContain('Title of EAM-1');
    expect(
      sidebar()?.querySelectorAll('issue-details-panel button:enabled')
    ).toHaveLength(0);
    sidebar()?.querySelector<HTMLElement>('vp-editor-view')?.click();
    await settle();
    expect(sidebar()?.querySelector('vp-text-editor')).toBeNull();
  });

  it('closes on Escape only if nothing else handles the key', async () => {
    await open('/?issue=EAM-1');

    button('Change state from To Do').click();
    await settle();
    press(document.body);
    await settle();
    expect(sidebar()?.querySelector('[role="listbox"]')).toBeNull();
    expect(sidebar()).not.toBeNull();

    openDialogs.push({});
    press(document.body);
    await settle();
    expect(sidebar()).not.toBeNull();

    openDialogs.length = 0;
    // the trigger of a closed menu stops the key
    press(button('Change priority'));
    await settle();
    expect(sidebar()).toBeNull();
  });
});
