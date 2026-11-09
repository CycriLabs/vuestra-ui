import { WorkflowDto } from '@vuestra/projects/api';
import {
  hasDoneState,
  initialStateId,
  workflowStateRows,
} from './workflow-overview';

const base = { creator: 'me', created: '', updated: '' };

const WORKFLOW: Pick<WorkflowDto, 'states' | 'transitions'> = {
  states: [
    { ...base, id: 'done', name: 'Done', position: 2, category: 'TODO' },
    { ...base, id: 'todo', name: 'To Do', position: 0, category: 'TODO' },
    {
      ...base,
      id: 'doing',
      name: 'Doing',
      position: 1,
      category: 'IN_PROGRESS',
    },
  ],
  transitions: [
    { ...base, name: 'Start', fromStateId: 'todo', toStateId: 'doing' },
    { ...base, name: 'Finish', fromStateId: 'doing', toStateId: 'done' },
    { ...base, name: 'Back', fromStateId: 'doing', toStateId: 'todo' },
  ],
};

describe('workflow overview', () => {
  it('starts new issues in the state with the lowest position', () => {
    expect(initialStateId(WORKFLOW)).toBe('todo');
    expect(initialStateId({ states: [] })).toBeUndefined();
  });

  // The workflow "Dev" had a "Done" state of the category To do.
  it('tells whether a state is in the category Done', () => {
    expect(hasDoneState(WORKFLOW)).toBe(false);
    expect(
      hasDoneState({
        states: [{ ...base, id: 'd', name: 'Done', category: 'DONE' }],
      })
    ).toBe(true);
  });

  it('lists the states in board order with their targets', () => {
    expect(
      workflowStateRows(WORKFLOW).map(row => [
        row.state.name,
        row.initial,
        row.targets,
      ])
    ).toEqual([
      ['To Do', true, ['Doing']],
      ['Doing', false, ['Done', 'To Do']],
      ['Done', false, []],
    ]);
  });
});
