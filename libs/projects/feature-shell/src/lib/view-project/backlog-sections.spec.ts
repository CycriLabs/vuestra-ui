import { CdkDragDrop } from '@angular/cdk/drag-drop';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { SprintDto } from '@vuestra/projects/api';
import { BacklogSections } from './backlog-sections';
import {
  BacklogMove,
  BacklogSection,
  backlogSections,
  ScrumIssue,
} from './scrum-layout';

const SPRINT: SprintDto = {
  id: 'sprint-1',
  name: 'Sprint 1',
  goal: 'Plan work in sprints',
  startDate: '2026-10-26',
  endDate: '2026-11-06',
  state: 'ACTIVE',
  projectId: 'p-1',
  creator: 'alice',
  created: '2026-10-01T08:00:00Z',
  updated: '2026-10-01T08:00:00Z',
};

const issue = (
  businessId: string,
  details: Partial<ScrumIssue> = {}
): ScrumIssue => ({
  id: businessId.toLowerCase(),
  businessId,
  title: `Title of ${businessId}`,
  type: 'STORY',
  priority: 'NORMAL',
  rank: businessId,
  ...details,
});

const ISSUES = [
  issue('EAM-1', { sprintId: 'sprint-1', estimation: 60, assignee: 'p-1' }),
  issue('EAM-2', { sprintId: 'sprint-1', estimation: 30 }),
  issue('EAM-3', { estimation: 15 }),
];

describe('BacklogSections', () => {
  let fixture: ComponentFixture<BacklogSections>;
  let element: HTMLElement;
  let moved: BacklogMove[];

  const sections = () => backlogSections([SPRINT], ISSUES);
  const component = () =>
    fixture.componentInstance as unknown as {
      onDrop: (
        event: CdkDragDrop<BacklogSection, BacklogSection, ScrumIssue>
      ) => void;
    };
  const headers = () =>
    Array.from(element.querySelectorAll('backlog-section-header')).map(header =>
      header.textContent?.replace(/\s+/g, ' ').trim()
    );
  const rows = (section: Element) =>
    Array.from(section.querySelectorAll('backlog-issue-row a')).map(link =>
      link.getAttribute('href')
    );
  const drop = (
    from: BacklogSection,
    to: BacklogSection,
    previousIndex: number,
    currentIndex: number
  ) => {
    const previousContainer = { data: from };
    const container = from === to ? previousContainer : { data: to };
    component().onDrop({
      previousContainer,
      container,
      previousIndex,
      currentIndex,
      item: { data: from.issues[previousIndex] },
    } as unknown as CdkDragDrop<BacklogSection, BacklogSection, ScrumIssue>);
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        BacklogSections,
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              projects: {
                secViewBacklog: {
                  backlog: 'Backlog',
                  active: 'Active',
                  issueCount: '{{ count }} issues',
                  openIssues: '{{ count }} open issues · {{ estimation }}',
                  done: '{{ done }} / {{ committed }} done',
                  addIssue: 'Add issue to backlog',
                  noIssues: 'No issues',
                },
              },
            },
          },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
      providers: [
        provideRouter([]),
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(BacklogSections);
    fixture.componentRef.setInput('sections', sections());
    fixture.componentRef.setInput('projectSlug', 'eam');
    fixture.componentRef.setInput(
      'assigneeNames',
      new Map([['p-1', 'Alice Wagner']])
    );
    moved = [];
    fixture.componentInstance.moved.subscribe(move => moved.push(move));
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('shows each sprint and the backlog with dates, issue count and progress', () => {
    const [sprint, backlog] = headers();

    expect(sprint).toContain('Sprint 1');
    expect(sprint).toContain('Active');
    expect(sprint).toContain('Oct 26, 2026 – Nov 6, 2026');
    expect(sprint).toContain('2 issues');
    expect(sprint).toContain('0m / 1h 30m done');
    expect(backlog).toContain('Backlog');
    expect(backlog).toContain('1 open issues · 15m');
  });

  it('shows the issues of each section as rows', () => {
    const [sprint, backlog] = Array.from(element.querySelectorAll('section'));

    // the key and the title both link to the issue
    expect(rows(sprint)).toEqual([
      '/projects/eam/issues/EAM-1',
      '/projects/eam/issues/EAM-1',
      '/projects/eam/issues/EAM-2',
      '/projects/eam/issues/EAM-2',
    ]);
    expect(rows(backlog)).toEqual([
      '/projects/eam/issues/EAM-3',
      '/projects/eam/issues/EAM-3',
    ]);
    expect(
      sprint.querySelector('vx-avatar[role=img]')?.getAttribute('aria-label')
    ).toBe('Alice Wagner');
    // unassigned issues get the dashed avatar
    expect(backlog.querySelector('unassigned-avatar')).not.toBeNull();
  });

  it('offers adding an issue to the backlog with actions', async () => {
    const added: unknown[] = [];
    fixture.componentInstance.addIssue.subscribe(() => added.push(true));
    fixture.componentRef.setInput('actions', true);
    await fixture.whenStable();

    const button = Array.from(
      element.querySelectorAll<HTMLButtonElement>('button')
    ).find(candidate =>
      candidate.textContent?.includes('Add issue to backlog')
    );
    button?.click();

    expect(added).toHaveLength(1);
  });

  it('collapses and expands a section', async () => {
    const toggle = element.querySelector<HTMLButtonElement>(
      'backlog-section-header button'
    ) as HTMLButtonElement;

    toggle.click();
    await fixture.whenStable();

    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(element.querySelectorAll('backlog-issue-row')).toHaveLength(1);

    toggle.click();
    await fixture.whenStable();

    expect(element.querySelectorAll('backlog-issue-row')).toHaveLength(3);
  });

  it('emits a reorder within a section relative to the new neighbor', () => {
    const [sprint] = sections();

    drop(sprint, sprint, 1, 0);

    expect(moved).toEqual([
      {
        issue: ISSUES[1],
        from: 'sprint-1',
        to: 'sprint-1',
        rank: { before: 'EAM-1' },
      },
    ]);
  });

  it('emits a move into another section', () => {
    const [sprint, backlog] = sections();

    drop(sprint, backlog, 0, 1);

    expect(moved).toEqual([
      {
        issue: ISSUES[0],
        from: 'sprint-1',
        to: null,
        rank: { after: 'EAM-3' },
      },
    ]);
  });

  it('ignores a drop at the same place', () => {
    const [sprint] = sections();

    drop(sprint, sprint, 1, 1);

    expect(moved).toEqual([]);
  });
});
