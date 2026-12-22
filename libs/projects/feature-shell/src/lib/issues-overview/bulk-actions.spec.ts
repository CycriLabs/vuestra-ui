import {
  BulkIssuesResultDto,
  IssueDto,
  WorkflowDto,
} from '@vuestra/projects/api';
import {
  commonProject,
  failedIssueList,
  failedIssues,
  moveTargets,
  projectSlugs,
  withFreshData,
} from './bulk-actions';

function state(id: string, position: number) {
  return {
    id,
    name: id,
    position,
    category: 'TODO',
  } as WorkflowDto['states'][number];
}

function transition(from: string, to: string) {
  return {
    name: `${from}-${to}`,
    fromStateId: from,
    toStateId: to,
  } as WorkflowDto['transitions'][number];
}

const workflow = {
  states: [state('done', 3), state('todo', 1), state('doing', 2)],
  transitions: [
    transition('todo', 'doing'),
    transition('doing', 'done'),
    transition('doing', 'todo'),
  ],
};

describe('moveTargets', () => {
  it('lists states every issue can reach, in board order', () => {
    expect(
      moveTargets(workflow, [
        { workflowStateId: 'doing' },
        { workflowStateId: 'doing' },
      ]).map(s => s.id)
    ).toEqual(['todo', 'done']);
  });

  it('keeps states some issues are in already', () => {
    expect(
      moveTargets(workflow, [
        { workflowStateId: 'todo' },
        { workflowStateId: 'doing' },
      ]).map(s => s.id)
    ).toEqual(['todo', 'doing']);
  });

  it('leaves out states an issue has no transition to', () => {
    expect(
      moveTargets(workflow, [
        { workflowStateId: 'todo' },
        { workflowStateId: 'done' },
      ]).map(s => s.id)
    ).toEqual([]);
  });

  it('allows any state for issues without state', () => {
    expect(
      moveTargets(workflow, [{ workflowStateId: undefined }]).map(s => s.id)
    ).toEqual(['todo', 'doing', 'done']);
  });

  it('is empty without workflow', () => {
    expect(moveTargets(undefined, [{ workflowStateId: 'todo' }])).toEqual([]);
  });
});

describe('commonProject', () => {
  const issue = (projectId: string) =>
    ({ project: { id: projectId } }) as IssueDto;

  it('returns the project all issues share', () => {
    expect(commonProject([issue('a'), issue('a')])?.id).toBe('a');
  });

  it('returns null for issues of several projects', () => {
    expect(commonProject([issue('a'), issue('b')])).toBeNull();
    expect(commonProject([])).toBeNull();
  });
});

describe('failed issues', () => {
  const issues = ['1', '2', '3', '4'].map(id => ({
    id,
    businessId: `A-${id}`,
  }));
  const result = (...failed: string[]): BulkIssuesResultDto => ({
    succeeded: [],
    failed: failed.map(issueId => ({
      issueId,
      businessId: `A-${issueId}`,
      reason: 'reason',
    })),
  });

  it('keeps the issues that failed in selection order', () => {
    expect(failedIssues(issues, result('3', '1'))).toEqual([
      issues[0],
      issues[2],
    ]);
    expect(failedIssues(issues, result())).toEqual([]);
  });

  it('leaves out issues that do not exist anymore', () => {
    expect(
      failedIssues(issues, {
        succeeded: [],
        failed: [
          { issueId: '1', businessId: 'A-1', reason: 'no transition' },
          { issueId: '2', reason: 'not found' },
        ],
      })
    ).toEqual([issues[0]]);
  });

  it('lists the business IDs of the failed issues', () => {
    expect(failedIssueList(issues, result('2', '4'))).toBe('A-2, A-4');
  });

  it('falls back to the reported business ID and the ID', () => {
    expect(
      failedIssueList(issues, {
        succeeded: [],
        failed: [
          { issueId: '9', businessId: 'B-9', reason: 'reason' },
          { issueId: '8', reason: 'not found' },
        ],
      })
    ).toBe('B-9, 8');
  });

  it('shortens long lists', () => {
    expect(failedIssueList(issues, result('1', '2', '3', '4'), 2)).toBe(
      'A-1, A-2 +2'
    );
  });
});

describe('withFreshData', () => {
  it('replaces issues by their current version', () => {
    const stale = [
      { id: '1', workflowStateId: 'open' },
      { id: '2', workflowStateId: 'open' },
    ];
    const fresh = [
      { id: '2', workflowStateId: 'done' },
      { id: '3', workflowStateId: 'open' },
    ];

    expect(withFreshData(stale, fresh)).toEqual([stale[0], fresh[0]]);
  });
});

describe('projectSlugs', () => {
  it('lists every project once, whatever the order of the issues', () => {
    const issue = (slug: string) => ({ project: { slug } }) as IssueDto;

    expect(projectSlugs([issue('b'), issue('a'), issue('b')])).toEqual([
      'a',
      'b',
    ]);
    expect(projectSlugs([])).toEqual([]);
  });
});
