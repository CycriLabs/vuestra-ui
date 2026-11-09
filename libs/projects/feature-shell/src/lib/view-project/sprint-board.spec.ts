import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BoardCell, BoardMove } from '@vuestra/pro/board';
import { I18N_SCOPE, TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { IssueType, SprintDto, WorkflowDto } from '@vuestra/projects/api';
import en from '../../i18n/en.json';
import { ScrumIssue } from './scrum-layout';
import { SprintBoard } from './sprint-board';

const SPRINT: SprintDto = {
  id: 'sprint-1',
  name: 'Sprint 1',
  goal: 'Plan work in sprints',
  startDate: '2026-10-19',
  endDate: '2026-10-30',
  state: 'ACTIVE',
  projectId: 'p-1',
  creator: 'alice',
  created: '2026-10-01T08:00:00Z',
  updated: '2026-10-01T08:00:00Z',
};

const base = {
  creator: 'alice',
  created: '2026-10-01T08:00:00Z',
  updated: '2026-10-01T08:00:00Z',
};

const state = (
  id: string,
  name: string,
  position: number,
  category: WorkflowDto['states'][number]['category']
) => ({ ...base, id, name, position, category });

const transition = (fromStateId: string, toStateId: string) => ({
  ...base,
  name: `${fromStateId} → ${toStateId}`,
  fromStateId,
  toStateId,
});

const WORKFLOW: WorkflowDto = {
  ...base,
  id: 'wf-1',
  name: 'Development',
  standard: false,
  states: [
    state('done', 'Done', 3, 'DONE'),
    state('todo', 'To Do', 0, 'TODO'),
    state('in-progress', 'In Progress', 1, 'IN_PROGRESS'),
    state('review', 'Review', 2, 'IN_PROGRESS'),
  ],
  transitions: [
    transition('todo', 'in-progress'),
    transition('in-progress', 'review'),
    transition('review', 'done'),
  ],
};

const issue = (
  businessId: string,
  workflowStateId: string,
  details: Partial<ScrumIssue> = {}
): ScrumIssue => ({
  id: businessId.toLowerCase(),
  businessId,
  title: businessId,
  type: 'STORY',
  priority: 'NORMAL',
  rank: businessId,
  sprintId: 'sprint-1',
  workflowStateId,
  ...details,
});

const ISSUES = [
  issue('EAM-1', 'todo', { estimation: 60, assignee: 'p-1', type: 'BUG' }),
  issue('EAM-2', 'in-progress', { estimation: 30, assignee: 'p-2' }),
  issue('EAM-3', 'done', { estimation: 90 }),
];

describe('SprintBoard', () => {
  let fixture: ComponentFixture<SprintBoard>;
  let element: HTMLElement;
  let moves: BoardMove<ScrumIssue>[];

  const component = () =>
    fixture.componentInstance as unknown as {
      canDrop: (issue: ScrumIssue, to: BoardCell) => boolean;
      assignees: { set(ids: string[]): void };
      query: { set(query: string): void };
      types: { set(types: IssueType[]): void };
    };
  const text = () => element.textContent?.replace(/\s+/g, ' ') ?? '';
  const columnTitles = () =>
    Array.from(element.querySelectorAll('[role="columnheader"]')).map(header =>
      header.textContent?.replace(/\s+/g, ' ').trim()
    );
  const byTestId = (id: string) =>
    element
      .querySelector(`[data-testid="${id}"]`)
      ?.textContent?.replace(/\s+/g, ' ')
      .trim();
  const goal = () => byTestId('goal');
  const progress = () => byTestId('progress');
  const remaining = () =>
    element.querySelector('sprint-end-tag')?.textContent?.trim();
  const cardIds = () =>
    Array.from(element.querySelectorAll('issue-card a')).map(link =>
      link.getAttribute('href')?.split('/').pop()
    );

  async function setup(today: Date, sprint = SPRINT) {
    await TestBed.configureTestingModule({
      imports: [
        SprintBoard,
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              projectLabels: {
                sprintEnd: {
                  daysLeft: '{{ days }} days left',
                  lastDay: 'Last day',
                  endedYesterday: 'Ended yesterday',
                  endedDaysAgo: 'Ended {{ ago }} days ago',
                },
              },
              projects: en,
            },
          },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
      providers: [
        provideRouter([]),
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
        // The project routes provide the `projects` scope.
        { provide: I18N_SCOPE, useValue: 'projects', multi: true },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SprintBoard);
    fixture.componentRef.setInput('sprint', sprint);
    fixture.componentRef.setInput('workflow', WORKFLOW);
    fixture.componentRef.setInput('issues', ISSUES);
    fixture.componentRef.setInput('projectSlug', 'eam');
    fixture.componentRef.setInput('today', today);
    fixture.componentRef.setInput(
      'assigneeNames',
      new Map([
        ['p-1', 'Alice Wagner'],
        ['p-2', 'Bob Becker'],
      ])
    );
    moves = [];
    fixture.componentInstance.moved.subscribe(move => moves.push(move));
    element = fixture.nativeElement;
    await fixture.whenStable();
  }

  it('shows the sprint, its remaining days and done vs. committed', async () => {
    await setup(new Date(2026, 9, 24));

    expect(text()).toContain('Sprint 1');
    expect(text()).toContain('Oct 19, 2026 – Oct 30, 2026');
    expect(goal()).toBe('Plan work in sprints');
    expect(remaining()).toBe('7 days left');
    expect(progress()).toContain('1h 30m / 3h');
    expect(progress()).toContain('1 of 3 issues done');
  });

  it.each([
    [new Date(2026, 9, 30), 'Last day'],
    [new Date(2026, 9, 31), 'Ended yesterday'],
  ])('shows the remaining days on %s', async (today, label) => {
    await setup(today);

    expect(remaining()).toBe(label);
  });

  it('says when the sprint has no goal', async () => {
    await setup(new Date(2026, 9, 24), { ...SPRINT, goal: null });

    expect(goal()).toBe('No goal set');
  });

  it('emits complete for the sprint', async () => {
    await setup(new Date(2026, 9, 24));
    const completed: unknown[] = [];
    fixture.componentInstance.completeSprint.subscribe(sprint =>
      completed.push(sprint)
    );

    Array.from(element.querySelectorAll<HTMLButtonElement>('button'))
      .find(button => button.textContent?.includes('Complete sprint'))
      ?.click();

    expect(completed).toEqual([SPRINT]);
  });

  it('links to the backlog', async () => {
    await setup(new Date(2026, 9, 24));

    const link = Array.from(element.querySelectorAll('a')).find(anchor =>
      anchor.textContent?.includes('Plan in backlog')
    );
    expect(link?.getAttribute('href')).toBe('/projects/eam/backlog');
  });

  it('shows the workflow states as columns with the issues', async () => {
    await setup(new Date(2026, 9, 24));

    expect(columnTitles()).toEqual([
      'To Do 1',
      'In Progress 1',
      'Review 0',
      'Done 1',
    ]);
    expect(cardIds()).toEqual(['EAM-1', 'EAM-2', 'EAM-3']);
  });

  it('shows issues in a state outside the workflow in an extra column', async () => {
    await setup(new Date(2026, 9, 24));
    fixture.componentRef.setInput('issues', [
      ...ISSUES,
      issue('EAM-4', 'state-of-another-workflow'),
    ]);
    await fixture.whenStable();

    expect(columnTitles()).toEqual([
      'To Do 1',
      'In Progress 1',
      'Review 0',
      'Done 1',
      'Not in this workflow 1',
    ]);
    expect(cardIds()).toContain('EAM-4');
    expect(
      component().canDrop(issue('EAM-4', 'state-of-another-workflow'), {
        columnId: 'todo',
        swimlaneId: null,
      })
    ).toBe(false);
  });

  it('filters the issues by assignee and type', async () => {
    await setup(new Date(2026, 9, 24));

    component().assignees.set(['p-1', 'p-2']);
    await fixture.whenStable();
    expect(cardIds()).toEqual(['EAM-1', 'EAM-2']);

    component().types.set(['BUG']);
    await fixture.whenStable();
    expect(cardIds()).toEqual(['EAM-1']);
  });

  it('filters the cards by text', async () => {
    await setup(new Date(2026, 9, 24));

    component().query.set('eam-2');
    await fixture.whenStable();

    expect(cardIds()).toEqual(['EAM-2']);
  });

  it('allows moves along the workflow transitions only', async () => {
    await setup(new Date(2026, 9, 24));
    const cell = (columnId: string) => ({ columnId, swimlaneId: null });

    expect(component().canDrop(ISSUES[0], cell('in-progress'))).toBe(true);
    expect(component().canDrop(ISSUES[0], cell('done'))).toBe(false);
    expect(component().canDrop(ISSUES[1], cell('review'))).toBe(true);
  });
});
