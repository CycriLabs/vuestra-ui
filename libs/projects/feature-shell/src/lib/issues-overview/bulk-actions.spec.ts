import { IssueDto, WorkflowDto } from '@vuestra/projects/api';
import { commonProject, moveTargets } from './bulk-actions';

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
