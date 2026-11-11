import { SprintDto } from '@vuestra/projects/api';
import {
  applyBacklogMove,
  backlogSections,
  filterIssues,
  parseLocalDate,
  rankRelativeTo,
  remainingDays,
  ScrumIssue,
  sortByRank,
  sprintProgress,
  sumEstimation,
} from './scrum-layout';

const base = {
  creator: 'alice',
  created: '2026-10-01T08:00:00Z',
  updated: '2026-10-01T08:00:00Z',
  projectId: 'p-1',
};

const sprint = (id: string, state: SprintDto['state']): SprintDto => ({
  ...base,
  id,
  name: id,
  state,
});

const issue = (
  businessId: string,
  rank: string,
  details: Partial<ScrumIssue> = {}
): ScrumIssue => ({
  id: businessId.toLowerCase(),
  businessId,
  title: businessId,
  type: 'STORY',
  priority: 'NORMAL',
  rank,
  ...details,
});

const ids = (issues: readonly ScrumIssue[]) =>
  issues.map(issue => issue.businessId);

describe('sortByRank', () => {
  it('orders by character codes, not by locale', () => {
    const issues = [issue('A', 'a1'), issue('B', 'Zz'), issue('C', 'a0V')];

    expect(ids(sortByRank(issues))).toEqual(['B', 'C', 'A']);
  });
});

describe('sumEstimation', () => {
  it('counts issues without estimation as 0', () => {
    expect(sumEstimation([{ estimation: 60 }, {}, { estimation: 30 }])).toBe(
      90
    );
  });
});

describe('backlogSections', () => {
  const sprints = [
    sprint('planned-1', 'PLANNED'),
    sprint('completed', 'COMPLETED'),
    sprint('active', 'ACTIVE'),
    sprint('planned-2', 'PLANNED'),
  ];

  it('shows the active sprint, the planned sprints and the backlog', () => {
    expect(backlogSections(sprints, []).map(section => section.id)).toEqual([
      'active',
      'planned-1',
      'planned-2',
      null,
    ]);
  });

  it('groups the issues in their order and sums their estimations', () => {
    const issues = [
      issue('A', 'a0', { sprintId: 'active', estimation: 60 }),
      issue('B', 'a1', { estimation: 15 }),
      issue('C', 'a2', { sprintId: 'active', estimation: 30 }),
      issue('D', 'a3', { sprintId: 'completed' }),
      issue('E', 'a4'),
    ];

    const sections = backlogSections(sprints, issues);

    expect(ids(sections[0].issues)).toEqual(['A', 'C']);
    expect(sections[0].estimation).toBe(90);
    expect(sections[1].issues).toEqual([]);
    expect(ids(sections[3].issues)).toEqual(['B', 'E']);
    expect(sections[3].estimation).toBe(15);
    expect(sections[3].sprint).toBeNull();
  });
});

describe('rankRelativeTo', () => {
  const issues = [issue('A', 'a0'), issue('B', 'a1')];

  it('ranks before the issue at the drop position', () => {
    expect(rankRelativeTo(issues, 0)).toEqual({ before: 'A' });
    expect(rankRelativeTo(issues, 1)).toEqual({ before: 'B' });
  });

  it('ranks after the last issue when dropped at the end', () => {
    expect(rankRelativeTo(issues, 2)).toEqual({ after: 'B' });
  });

  it('has no neighbor in an empty section', () => {
    expect(rankRelativeTo([], 0)).toBeNull();
  });
});

describe('applyBacklogMove', () => {
  const issues = [
    issue('A', 'a0', { sprintId: 's-1' }),
    issue('B', 'a1', { sprintId: 's-1' }),
    issue('C', 'a2'),
    issue('D', 'a3'),
  ];

  it('moves an issue before another one', () => {
    const moved = applyBacklogMove(issues, {
      issue: issues[3],
      from: null,
      to: 's-1',
      rank: { before: 'B' },
    });

    expect(ids(moved)).toEqual(['A', 'D', 'B', 'C']);
    expect(moved[1].sprintId).toBe('s-1');
  });

  it('moves an issue after another one', () => {
    const moved = applyBacklogMove(issues, {
      issue: issues[0],
      from: 's-1',
      to: null,
      rank: { after: 'D' },
    });

    expect(ids(moved)).toEqual(['B', 'C', 'D', 'A']);
    expect(moved[3].sprintId).toBeUndefined();
  });

  it('keeps the place of an issue moved into an empty section', () => {
    const moved = applyBacklogMove(issues, {
      issue: issues[2],
      from: null,
      to: 's-2',
      rank: null,
    });

    expect(ids(moved)).toEqual(['A', 'B', 'C', 'D']);
    expect(moved[2].sprintId).toBe('s-2');
  });
});

describe('parseLocalDate', () => {
  it('parses a date without time as local date', () => {
    const date = parseLocalDate('2026-10-26');

    expect([date.getFullYear(), date.getMonth(), date.getDate()]).toEqual([
      2026, 9, 26,
    ]);
  });
});

describe('sprintProgress', () => {
  it('sums the estimation of all and of the done issues', () => {
    const issues = [
      issue('A', 'a0', { estimation: 60, workflowStateId: 'done' }),
      issue('B', 'a1', { estimation: 30, workflowStateId: 'doing' }),
      issue('C', 'a2', { workflowStateId: 'done' }),
      issue('D', 'a3', { estimation: 15 }),
    ];

    expect(sprintProgress(issues, new Set(['done']))).toEqual({
      committed: 105,
      done: 60,
    });
  });
});

describe('remainingDays', () => {
  const today = new Date(2026, 9, 24, 15, 30);

  it('counts the days left including today', () => {
    expect(remainingDays({ endDate: '2026-10-30' }, today)).toBe(7);
    expect(remainingDays({ endDate: '2026-10-24' }, today)).toBe(1);
    expect(remainingDays({ endDate: '2026-10-23' }, today)).toBe(0);
  });

  it('has no remaining days without end date', () => {
    expect(remainingDays({}, today)).toBeNull();
  });
});

describe('filterIssues', () => {
  const issues = [
    issue('A', 'a0', { assignee: 'alice', type: 'BUG' }),
    issue('B', 'a1', { assignee: 'bob', type: 'STORY' }),
    issue('C', 'a2', { type: 'BUG' }),
  ];

  it('filters by assignees and types', () => {
    expect(ids(filterIssues(issues, { assignees: [], types: [] }))).toEqual([
      'A',
      'B',
      'C',
    ]);
    expect(
      ids(filterIssues(issues, { assignees: ['alice', 'bob'], types: [] }))
    ).toEqual(['A', 'B']);
    expect(
      ids(filterIssues(issues, { assignees: [], types: ['BUG'] }))
    ).toEqual(['A', 'C']);
    expect(
      ids(filterIssues(issues, { assignees: ['bob'], types: ['BUG'] }))
    ).toEqual([]);
  });

  it('filters by text in the title or the business ID', () => {
    const titled = [
      issue('EAM-1', 'a0', { title: 'Fix the login' }),
      issue('EAM-12', 'a1', { title: 'Add a report' }),
    ];
    const filter = (query: string) =>
      ids(filterIssues(titled, { assignees: [], types: [], query }));

    expect(filter('LOGIN')).toEqual(['EAM-1']);
    expect(filter('eam-12')).toEqual(['EAM-12']);
    expect(filter('  ')).toEqual(['EAM-1', 'EAM-12']);
  });
});
