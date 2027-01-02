import { Location } from '@angular/common';
import {
  HttpTestingController,
  TestRequest,
} from '@angular/common/http/testing';
import { Component, signal, Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router, withRouterConfig } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Permission } from '@vuestra/access/api';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { DEFAULT_DIALOG_CONFIG_PROVIDER } from '@vuestra/components/dialog';
import { ToastService } from '@vuestra/components/toast';
import { AuthService } from '@vuestra/core/auth';
import { QueryClient } from '@vuestra/core/http';
import { provideHttpTesting, QUERY_TIMEOUT } from '@vuestra/core/http/testing';
import { I18N_SCOPE, TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { BoardMove } from '@vuestra/pro/board';
import { IssueDto, WorkflowDto } from '@vuestra/projects/api';
import Quill from 'quill';
import en from '../../i18n/en.json';
import { issueBoardGuard } from './board-issue';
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

@Component({ template: 'Another page' })
class AnotherPage {}

describe.each<[string, Type<unknown>]>([
  ['kanban board', ProjectBoards],
  ['sprint board', ProjectSprintBoard],
])('IssueSidebar on the %s', (_, board) => {
  let harness: RouterTestingHarness;
  let fixture: ComponentFixture<unknown>;
  let element: HTMLElement;
  let httpController: HttpTestingController;
  let router: Router;
  let issues: IssueDto[];
  let permission: Permission;
  let failing: boolean;
  let signedIn: boolean;
  let commands: TestRequest[];
  let issueSidebarOpen: ReturnType<typeof signal<boolean>>;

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

  const question = () =>
    document.querySelector<HTMLElement>('vx-dialog-container');
  const answerQuestion = (label: string) =>
    Array.from(question()?.querySelectorAll('button') ?? [])
      .find(b => b.textContent?.trim() === label)
      ?.click();

  /** Opens the editor of the description and types a text into it. */
  async function type(text: string) {
    sidebar()?.querySelector<HTMLElement>('vp-editor-view')?.click();
    fixture.detectChanges();
    await vi.waitFor(() =>
      expect(
        sidebar()?.querySelector('vp-text-editor .ql-editor')?.textContent
      ).toBeTruthy()
    );
    const quill = Quill.find(
      sidebar()?.querySelector('vp-text-editor .ql-container') as HTMLElement
    ) as Quill;
    quill.insertText(0, text, 'user');
    await settle();
  }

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
    // an open question holds back the navigation, and so the stability
    if (!question()) {
      await fixture.whenStable();
    }
  }

  async function open(url = '/') {
    harness = await RouterTestingHarness.create(url);
    // for the back button
    router.setUpLocationChangeListener();
    fixture = harness.fixture;
    element = fixture.nativeElement;
    // the focus needs an element of the document
    document.body.append(element);
    await settle();
  }

  async function click(key: string) {
    card(key).click();
    await settle();
  }

  beforeEach(async () => {
    permission = 'WRITE';
    failing = false;
    commands = [];
    signedIn = true;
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
        provideRouter(
          [
            { path: '', component: board, ...issueBoardGuard },
            { path: '**', component: AnotherPage },
          ],
          // as in the app, for the back button
          withRouterConfig({ canceledNavigationResolution: 'computed' })
        ),
        DEFAULT_DIALOG_CONFIG_PROVIDER,
        {
          provide: AuthService,
          useValue: { isAuthenticated: () => signedIn },
        },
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

    /** As with the keyboard: the button has the focus when it is pressed. */
    const retry = async () => {
      button('Try again').focus();
      expect(document.activeElement).toBe(button('Try again'));
      button('Try again').click();
      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(sidebar()?.getAttribute('aria-busy')).toBe('true');
      });
      expect(document.activeElement).toBe(sidebar());
      await settle();
    };

    await retry();
    expect(text()).toContain('code 500');
    expect(document.activeElement).toBe(sidebar());

    failing = false;
    await retry();
    expect(text()).toContain('Title of EAM-1');
    expect(document.activeElement).toBe(sidebar());

    press(document.activeElement as Element);
    await settle();
    expect(sidebar()).toBeNull();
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

    (harness.routeDebugElement?.componentInstance as MovingBoard).onMoved({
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

    TestBed.inject(ConfirmationService)
      .open({ title: 'Title', message: 'Message' })
      .subscribe();
    await settle();
    press(document.body);
    await settle();
    expect(sidebar()).not.toBeNull();

    answerQuestion('confirmationService.cancel');
    await settle();
    // the trigger of a closed menu stops the key
    press(button('Change priority'));
    await settle();
    expect(sidebar()).toBeNull();
  });

  describe('with an unsaved text', () => {
    const leave: [string, () => unknown, string][] = [
      ['another card', () => card('EAM-2').click(), '/?issue=EAM-2'],
      ['the close button', () => button('Close').click(), '/'],
      [
        'the link to the page',
        () =>
          sidebar()
            ?.querySelector<HTMLElement>('a[aria-label="Open issue page"]')
            ?.click(),
        '/projects/eam/issues/EAM-1',
      ],
      ['the back button', () => TestBed.inject(Location).back(), '/'],
    ];

    beforeEach(async () => {
      // the editor asks for it with the focus
      Range.prototype.getBoundingClientRect = () => new DOMRect();
      // jsdom has no layout, without which the CDK finds nothing to focus
      vi.spyOn(Element.prototype, 'getClientRects').mockReturnValue([
        new DOMRect(),
      ] as unknown as DOMRectList);
      await open();
      await click('EAM-1');
    });

    afterEach(() => vi.restoreAllMocks());

    it.each(leave)('asks before %s discards it', async (_, action, url) => {
      await type('Typed ');

      action();
      await settle();
      expect(question()?.textContent).toContain('Discard changes?');
      expect(document.activeElement?.textContent?.trim()).toBe('Keep editing');
      expect(text()).toContain('Title of EAM-1');

      answerQuestion('Keep editing');
      await settle();
      expect(question()).toBeNull();
      expect(router.url).toBe('/?issue=EAM-1');
      expect(TestBed.inject(Location).path()).toBe('?issue=EAM-1');
      expect(text()).toContain('Typed Text of EAM-1');
      expect(document.activeElement?.matches('.ql-editor')).toBe(true);

      action();
      await settle();
      answerQuestion('Discard');
      await settle();
      expect(router.url).toBe(url);
      expect(element.textContent).not.toContain('Typed');
    });

    it.each(leave)('does not ask for %s without it', async (_, action, url) => {
      sidebar()?.querySelector<HTMLElement>('vp-editor-view')?.click();
      await settle();

      action();
      await settle();
      expect(question()).toBeNull();
      expect(router.url).toBe(url);
    });

    it('keeps editing on Escape', async () => {
      await type('Typed ');
      button('Close').click();
      await settle();

      const escape = new KeyboardEvent('keydown', {
        key: 'Escape',
        keyCode: 27,
        bubbles: true,
        cancelable: true,
      });
      document.activeElement?.dispatchEvent(escape);
      await settle();
      expect(question()).toBeNull();
      expect(router.url).toBe('/?issue=EAM-1');
      expect(text()).toContain('Typed Text of EAM-1');
      expect(document.activeElement?.matches('.ql-editor')).toBe(true);
    });

    it('does not ask for other parameters or after a sign-out', async () => {
      await type('Typed ');

      await router.navigateByUrl('/?issue=EAM-1&board=board-2');
      await settle();
      expect(question()).toBeNull();
      expect(text()).toContain('Typed Text of EAM-1');

      signedIn = false;
      await router.navigateByUrl('/home');
      await settle();
      expect(question()).toBeNull();
      expect(router.url).toBe('/home');
    });
  });
});
