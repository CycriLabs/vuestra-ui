import { KanbanBoardSwimlaneDto, WorkflowDto } from '@vuestra/projects/api';
import {
  DEFAULT_SWIMLANE_ID,
  isKanbanTransition,
  kanbanColumnOf,
  kanbanColumns,
  kanbanSwimlaneOf,
  kanbanSwimlanes,
  OTHER_STATES_COLUMN_ID,
  withOtherStatesColumn,
} from './kanban-board-layout';

const base = { creator: 'me', created: '', updated: '' };

const WORKFLOW: Pick<WorkflowDto, 'states'> = {
  states: [
    { ...base, id: 'done', name: 'Done', position: 2, category: 'DONE' },
    { ...base, id: 'later', name: 'Later', category: 'TODO' },
    {
      ...base,
      id: 'todo',
      name: 'To Do',
      color: '#3b82f6',
      position: 0,
      category: 'TODO',
    },
    {
      ...base,
      id: 'doing',
      name: 'Doing',
      position: 1,
      category: 'IN_PROGRESS',
    },
  ],
};

function swimlane(
  id: string,
  filterString: string,
  position?: number | null
): KanbanBoardSwimlaneDto {
  return { ...base, id, name: id.toUpperCase(), filterString, position };
}

describe('kanbanColumns', () => {
  it('shows all states in workflow order without visible states', () => {
    expect(kanbanColumns({ visibleStateIds: null }, WORKFLOW)).toEqual([
      { id: 'todo', title: 'To Do', color: '#3b82f6', wipLimit: null },
      {
        id: 'doing',
        title: 'Doing',
        color: 'var(--info)',
        wipLimit: null,
      },
      { id: 'done', title: 'Done', color: 'var(--success)', wipLimit: null },
      {
        id: 'later',
        title: 'Later',
        color: 'var(--muted-foreground)',
        wipLimit: null,
      },
    ]);
    expect(
      kanbanColumns({ visibleStateIds: [] }, WORKFLOW).map(column => column.id)
    ).toEqual(['todo', 'doing', 'done', 'later']);
  });

  it('shows only the visible states in workflow order', () => {
    expect(
      kanbanColumns({ visibleStateIds: ['done', 'todo'] }, WORKFLOW).map(
        column => column.id
      )
    ).toEqual(['todo', 'done']);
  });

  it('shows the WIP limits of the columns', () => {
    expect(
      kanbanColumns(
        {
          visibleStateIds: null,
          columnSettings: [
            { stateId: 'doing', wipLimit: 3 },
            { stateId: 'done', wipLimit: null },
          ],
        },
        WORKFLOW
      ).map(column => column.wipLimit)
    ).toEqual([null, 3, null, null]);
  });
});

describe('kanbanColumnOf', () => {
  it('is the state of the issue if the workflow has it', () => {
    expect(kanbanColumnOf(WORKFLOW, 'doing')).toBe('doing');
  });

  it('is the column of other states for a state outside the workflow', () => {
    expect(kanbanColumnOf(WORKFLOW, 'state-of-another-workflow')).toBe(
      OTHER_STATES_COLUMN_ID
    );
    expect(kanbanColumnOf(WORKFLOW, undefined)).toBe(OTHER_STATES_COLUMN_ID);
  });
});

describe('withOtherStatesColumn', () => {
  const columns = kanbanColumns({}, WORKFLOW);

  it('keeps the columns if all issues are in states of the workflow', () => {
    expect(
      withOtherStatesColumn(columns, WORKFLOW, ['todo', 'done'], 'Other')
    ).toBe(columns);
  });

  // An issue of a sprint kept the state of the project's former workflow and
  // was missing on the sprint board.
  it('adds the column of other states for issues outside the workflow', () => {
    expect(
      withOtherStatesColumn(columns, WORKFLOW, ['todo', 'former'], 'Other').map(
        column => [column.id, column.title]
      )
    ).toEqual([
      ['todo', 'To Do'],
      ['doing', 'Doing'],
      ['done', 'Done'],
      ['later', 'Later'],
      [OTHER_STATES_COLUMN_ID, 'Other'],
    ]);
  });
});

describe('isKanbanTransition', () => {
  const workflow: Pick<WorkflowDto, 'transitions'> = {
    transitions: [
      { ...base, name: 'Start', fromStateId: 'todo', toStateId: 'doing' },
      { ...base, name: 'Finish', fromStateId: 'doing', toStateId: 'done' },
    ],
  };

  it('allows the transitions of the workflow', () => {
    expect(isKanbanTransition(workflow, 'todo', 'doing')).toBe(true);
    expect(isKanbanTransition(workflow, 'doing', 'done')).toBe(true);
  });

  it('rejects moves without a transition', () => {
    expect(isKanbanTransition(workflow, 'todo', 'done')).toBe(false);
    expect(isKanbanTransition(workflow, 'doing', 'todo')).toBe(false);
  });
});

describe('kanbanSwimlanes', () => {
  it('has no rows for a board without swimlanes', () => {
    expect(kanbanSwimlanes({ swimlanes: null }, 'Other')).toEqual([]);
    expect(kanbanSwimlanes({ swimlanes: [] }, 'Other')).toEqual([]);
  });

  it('orders the swimlanes and appends the default lane', () => {
    expect(
      kanbanSwimlanes(
        {
          swimlanes: [
            swimlane('b', 'type:BUG', 1),
            swimlane('c', 'type:EPIC'),
            swimlane('a', 'priority:HIGH', 0),
          ],
        },
        'Other'
      )
    ).toEqual([
      { id: 'a', title: 'A' },
      { id: 'b', title: 'B' },
      { id: 'c', title: 'C' },
      { id: DEFAULT_SWIMLANE_ID, title: 'Other' },
    ]);
  });
});

describe('kanbanSwimlaneOf', () => {
  const board = {
    swimlanes: [swimlane('bugs', 'type:BUG', 1), swimlane('urgent', '', 0)],
  };

  it('is null for a board without swimlanes', () => {
    expect(kanbanSwimlaneOf({ swimlanes: [] }, 'bugs')).toBeNull();
    expect(kanbanSwimlaneOf({ swimlanes: null }, undefined)).toBeNull();
  });

  it('keeps issues in a swimlane of the board', () => {
    expect(kanbanSwimlaneOf(board, 'urgent')).toBe('urgent');
    expect(kanbanSwimlaneOf(board, 'bugs')).toBe('bugs');
  });

  it('puts issues without a swimlane of the board into the default lane', () => {
    expect(kanbanSwimlaneOf(board, undefined)).toBe(DEFAULT_SWIMLANE_ID);
    expect(kanbanSwimlaneOf(board, null)).toBe(DEFAULT_SWIMLANE_ID);
    expect(kanbanSwimlaneOf(board, 'other')).toBe(DEFAULT_SWIMLANE_ID);
  });
});
