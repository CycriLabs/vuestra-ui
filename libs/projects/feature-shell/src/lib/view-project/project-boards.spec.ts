import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { I18N_SCOPE, TranslocoTestingModule } from '@eam-js/core/i18n';
import { MOCK_KANBAN_BOARDS, MOCK_KANBAN_ISSUES } from './kanban-board-mock';
import { ProjectBoards } from './project-boards';
import { ViewProjectStore } from './view-project-store';

describe('ProjectBoards', () => {
  let fixture: ComponentFixture<ProjectBoards>;
  let element: HTMLElement;

  const projectQuery = {
    isError: signal(false),
    isLoading: signal(false),
    isSuccess: signal(true),
    data: signal({ slug: 'eam' }),
  };

  const columnTitles = () =>
    Array.from(element.querySelectorAll('[role="columnheader"]')).map(header =>
      header.querySelector('.truncate')?.textContent?.trim()
    );
  const laneTitles = () =>
    Array.from(element.querySelectorAll('vx-board button')).map(button =>
      button.textContent?.replace(/\s+/g, ' ').trim()
    );
  const cardIds = (cell: Element) =>
    Array.from(cell.querySelectorAll('issue-card a')).map(link =>
      link.getAttribute('href')?.split('/').pop()
    );
  const cell = (label: string) =>
    element.querySelector(`vx-board [role="list"][aria-label="${label}"]`);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        ProjectBoards,
        TranslocoTestingModule.forRoot({
          langs: {
            en: {},
            'projects/en': {
              secViewBoards: { defaultSwimlane: 'Other issues' },
            },
          },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
      providers: [
        provideRouter([]),
        // The project routes provide the `projects` scope.
        { provide: I18N_SCOPE, useValue: 'projects', multi: true },
        {
          provide: ViewProjectStore,
          useValue: { projectQuery } as unknown as ViewProjectStore,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectBoards);
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('selects the first board', () => {
    expect(element.querySelector('vx-select')?.textContent).toContain(
      MOCK_KANBAN_BOARDS[0].name
    );
  });

  it('shows the visible workflow states in order as columns', () => {
    expect(columnTitles()).toEqual(['To Do', 'In Progress', 'Review', 'Done']);
  });

  it('shows the swimlanes in order followed by the default lane', () => {
    expect(laneTitles()).toEqual([
      'expand_more Urgent 2',
      'expand_more Bugs 2',
      'expand_more Other issues 5',
    ]);
  });

  it('places the issue cards by workflow state and swimlane', () => {
    const lists = Array.from(
      element.querySelectorAll('vx-board [role="list"]')
    );
    const placed = lists.flatMap(list => cardIds(list));

    expect(placed).toHaveLength(
      MOCK_KANBAN_ISSUES.filter(issue => issue.workflowStateId !== 'backlog')
        .length
    );
    expect(lists.map(cardIds)).toEqual([
      // Urgent
      [],
      ['MOCK-3'],
      ['MOCK-8'],
      [],
      // Bugs
      ['MOCK-5'],
      [],
      [],
      ['MOCK-10'],
      // Other issues
      ['MOCK-4'],
      ['MOCK-6', 'MOCK-11'],
      ['MOCK-7'],
      ['MOCK-9'],
    ]);
  });

  it('links the cards to the issues of the project', () => {
    const link = element.querySelector('issue-card a');

    expect(link?.getAttribute('href')).toMatch(
      /^\/projects\/eam\/issues\/MOCK-/
    );
  });

  it('renders a read-only board', () => {
    expect(element.querySelector('.cursor-grab')).toBeNull();
  });

  it('renders the selected board', async () => {
    fixture.componentInstance['selectedBoardId'].set(MOCK_KANBAN_BOARDS[1].id);
    await fixture.whenStable();

    expect(columnTitles()).toEqual([
      'Backlog',
      'To Do',
      'In Progress',
      'Review',
      'Done',
    ]);
    expect(laneTitles()).toEqual([]);
    expect(element.querySelectorAll('issue-card')).toHaveLength(
      MOCK_KANBAN_ISSUES.length
    );
    expect(cardIds(cell('Backlog') ?? element)).toEqual(['MOCK-1', 'MOCK-2']);
  });
});
