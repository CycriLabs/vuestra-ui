import { KanbanBoardSwimlaneDto, WorkflowDto } from '@eam-js/projects/api';
import {
  DEFAULT_SWIMLANE_ID,
  kanbanColumns,
  kanbanSwimlaneOf,
  kanbanSwimlanes,
  matchesFilter,
} from './kanban-board-layout';

const base = { creator: 'me', created: '', updated: '' };

const WORKFLOW: Pick<WorkflowDto, 'states'> = {
  states: [
    { ...base, id: 'done', name: 'Done', position: 2 },
    { ...base, id: 'later', name: 'Later' },
    { ...base, id: 'todo', name: 'To Do', color: '#3b82f6', position: 0 },
    { ...base, id: 'doing', name: 'Doing', position: 1 },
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
      { id: 'todo', title: 'To Do', color: '#3b82f6' },
      { id: 'doing', title: 'Doing', color: undefined },
      { id: 'done', title: 'Done', color: undefined },
      { id: 'later', title: 'Later', color: undefined },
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
    swimlanes: [
      swimlane('bugs', 'type:BUG', 1),
      swimlane('urgent', 'priority:URGENT', 0),
    ],
  };

  it('is null for a board without swimlanes', () => {
    expect(
      kanbanSwimlaneOf({ swimlanes: [] }, { type: 'BUG', priority: 'HIGH' })
    ).toBeNull();
  });

  it('picks the first matching swimlane in order', () => {
    expect(kanbanSwimlaneOf(board, { type: 'BUG', priority: 'URGENT' })).toBe(
      'urgent'
    );
    expect(kanbanSwimlaneOf(board, { type: 'BUG', priority: 'LOW' })).toBe(
      'bugs'
    );
  });

  it('puts unmatched issues into the default lane', () => {
    expect(kanbanSwimlaneOf(board, { type: 'STORY', priority: 'LOW' })).toBe(
      DEFAULT_SWIMLANE_ID
    );
  });
});

describe('matchesFilter', () => {
  const issue = { type: 'BUG', priority: 'HIGH', assignee: 'anna' } as const;

  it.each([
    ['type:BUG', true],
    ['priority:high', true],
    ['Assignee:Anna', true],
    ['  type:BUG   priority:HIGH ', true],
    ['type:BUG priority:LOW', false],
    ['assignee:ben', false],
    ['milestone:1.0', false],
    ['constructor:x', false],
    ['BUG', false],
    [':BUG', false],
  ])('%s matches: %s', (filter, expected) => {
    expect(matchesFilter(issue, filter)).toBe(expected);
  });

  it('does not match an assignee filter on unassigned issues', () => {
    expect(
      matchesFilter({ type: 'BUG', priority: 'HIGH' }, 'assignee:anna')
    ).toBe(false);
  });
});
