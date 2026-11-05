import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form } from '@angular/forms/signals';
import { KanbanBoardDto, WorkflowStateDto } from '@vuestra/projects/api';
import {
  KanbanBoardSettings,
  KanbanBoardSettingsModel,
  settingsSchema,
  toBoardSettings,
  toCreateBoard,
  toSettings,
  toSettingsModel,
  toUpdateBoard,
} from './kanban-board-settings-model';

const state = (
  id: string,
  position?: number,
  color?: string
): WorkflowStateDto => ({
  id,
  name: id.toUpperCase(),
  position,
  color,
  category: 'TODO',
  creator: 'alice',
  created: '2026-10-01T00:00:00',
  updated: '2026-10-01T00:00:00',
});

const STATES = [
  state('done', 2),
  state('todo', 0, '#ff0000'),
  state('doing', 1),
];

const BOARD: KanbanBoardSettings = {
  name: 'Team board',
  description: 'Daily work',
  filterString: 'assignee:alice',
  visibleStateIds: ['todo', 'done'],
  swimlanes: [
    { id: 'lane-2', name: 'Bugs', filterString: 'type:BUG', position: 1 },
    {
      id: 'lane-1',
      name: 'Urgent',
      filterString: 'priority:HIGH',
      position: 0,
    },
  ],
  wipLimits: { todo: 5 },
};

describe('toSettingsModel', () => {
  it('shows all states in workflow order for a new board', () => {
    const model = toSettingsModel(STATES);

    expect(model).toEqual({
      name: '',
      description: '',
      filterString: '',
      columns: [
        {
          stateId: 'todo',
          name: 'TODO',
          color: '#ff0000',
          visible: true,
          wipLimit: null,
        },
        {
          stateId: 'doing',
          name: 'DOING',
          color: '',
          visible: true,
          wipLimit: null,
        },
        {
          stateId: 'done',
          name: 'DONE',
          color: '',
          visible: true,
          wipLimit: null,
        },
      ],
      swimlanes: [],
    });
  });

  it('puts states without a position last', () => {
    const model = toSettingsModel([state('later'), ...STATES]);

    expect(model.columns.map(column => column.stateId)).toEqual([
      'todo',
      'doing',
      'done',
      'later',
    ]);
  });

  it('takes the filter, visible states, WIP limits and ordered swimlanes of a board', () => {
    const model = toSettingsModel(STATES, BOARD);

    expect(model.name).toBe('Team board');
    expect(model.description).toBe('Daily work');
    expect(model.filterString).toBe('assignee:alice');
    expect(
      model.columns.map(({ stateId, visible, wipLimit }) => ({
        stateId,
        visible,
        wipLimit,
      }))
    ).toEqual([
      { stateId: 'todo', visible: true, wipLimit: 5 },
      { stateId: 'doing', visible: false, wipLimit: null },
      { stateId: 'done', visible: true, wipLimit: null },
    ]);
    expect(model.swimlanes).toEqual([
      { id: 'lane-1', name: 'Urgent', filterString: 'priority:HIGH' },
      { id: 'lane-2', name: 'Bugs', filterString: 'type:BUG' },
    ]);
  });

  it('shows all states of a board without visible states', () => {
    const model = toSettingsModel(STATES, { ...BOARD, visibleStateIds: [] });

    expect(model.columns.every(column => column.visible)).toBe(true);
  });
});

describe('toSettings', () => {
  it('returns the settings of the board it was created from', () => {
    expect(toSettings(toSettingsModel(STATES, BOARD))).toEqual({
      ...BOARD,
      swimlanes: [BOARD.swimlanes[1], BOARD.swimlanes[0]],
    });
  });

  it('sends no visible states if all states are visible', () => {
    const settings = toSettings(toSettingsModel(STATES));

    expect(settings.visibleStateIds).toEqual([]);
  });

  it('keeps WIP limits of visible columns only', () => {
    const model = toSettingsModel(STATES, BOARD);
    model.columns[1].wipLimit = 3;
    model.columns[2].wipLimit = 2;

    expect(toSettings(model).wipLimits).toEqual({ todo: 5, done: 2 });
  });

  it('trims values and positions new swimlanes in their order', () => {
    const model: KanbanBoardSettingsModel = {
      ...toSettingsModel(STATES, BOARD),
      name: '  Board ',
      filterString: ' type:BUG ',
      swimlanes: [
        { id: null, name: ' New ', filterString: ' assignee:bob ' },
        { id: 'lane-1', name: 'Urgent', filterString: 'priority:HIGH' },
      ],
    };

    const settings = toSettings(model);

    expect(settings.name).toBe('Board');
    expect(settings.filterString).toBe('type:BUG');
    expect(settings.swimlanes).toEqual([
      { name: 'New', filterString: 'assignee:bob', position: 0 },
      {
        id: 'lane-1',
        name: 'Urgent',
        filterString: 'priority:HIGH',
        position: 1,
      },
    ]);
  });
});

describe('settingsSchema', () => {
  const createForm = (model: KanbanBoardSettingsModel) =>
    TestBed.runInInjectionContext(() =>
      form(
        signal(model),
        settingsSchema({
          noVisibleColumn: () => 'no visible column',
          wholeNumber: () => 'whole number',
        })
      )
    );

  it('accepts a valid board', () => {
    expect(createForm(toSettingsModel(STATES, BOARD))().valid()).toBe(true);
  });

  it('requires a name', () => {
    const f = createForm(toSettingsModel(STATES));

    expect(f.name().errors()).toEqual([
      expect.objectContaining({ kind: 'required' }),
    ]);
  });

  it('rejects a name of only whitespace', () => {
    const f = createForm({ ...toSettingsModel(STATES, BOARD), name: '   ' });

    expect(f.name().errors()).toEqual([
      expect.objectContaining({ kind: 'required' }),
    ]);
    expect(f().valid()).toBe(false);
  });

  it('requires at least one visible column', () => {
    const model = toSettingsModel(STATES, BOARD);
    model.columns.forEach(column => (column.visible = false));

    const f = createForm(model);

    expect(f.columns().errors()).toEqual([
      expect.objectContaining({
        kind: 'noVisibleColumn',
        message: 'no visible column',
      }),
    ]);
  });

  it('requires WIP limits to be positive whole numbers', () => {
    const model = toSettingsModel(STATES, BOARD);
    model.columns[0].wipLimit = 0;
    model.columns[2].wipLimit = 1.5;

    const f = createForm(model);

    expect(f.columns[0].wipLimit().errors()).toEqual([
      expect.objectContaining({ kind: 'min' }),
    ]);
    expect(f.columns[2].wipLimit().errors()).toEqual([
      expect.objectContaining({ kind: 'wholeNumber', message: 'whole number' }),
    ]);
  });

  it('disables the WIP limit of hidden columns', () => {
    const model = toSettingsModel(STATES, BOARD);
    model.columns[1].wipLimit = -1;

    const f = createForm(model);

    expect(f.columns[1].wipLimit().disabled()).toBe(true);
    expect(f().valid()).toBe(true);
  });

  it('accepts a board without a filter and does not check the filter syntax', () => {
    expect(
      createForm({
        ...toSettingsModel(STATES, BOARD),
        filterString: '',
      })().valid()
    ).toBe(true);
    expect(
      createForm({
        ...toSettingsModel(STATES, BOARD),
        filterString: '?? not a known syntax ((',
      })().valid()
    ).toBe(true);
  });

  it('requires a name and a filter for swimlanes but not a filter syntax', () => {
    const model = toSettingsModel(STATES, BOARD);
    model.swimlanes = [
      { id: null, name: '', filterString: '' },
      { id: null, name: 'Any', filterString: '?? not a known syntax ((' },
    ];

    const f = createForm(model);

    expect(f.swimlanes[0].name().errors()).toEqual([
      expect.objectContaining({ kind: 'required' }),
    ]);
    expect(f.swimlanes[0].filterString().errors()).toEqual([
      expect.objectContaining({ kind: 'required' }),
    ]);
    expect(f.swimlanes[1]().valid()).toBe(true);
  });

  it('rejects a swimlane name and filter of only whitespace', () => {
    const model = toSettingsModel(STATES, BOARD);
    model.swimlanes = [{ id: null, name: ' ', filterString: '\t ' }];

    const f = createForm(model);

    expect(f.swimlanes[0].name().errors()).toEqual([
      expect.objectContaining({ kind: 'required' }),
    ]);
    expect(f.swimlanes[0].filterString().errors()).toEqual([
      expect.objectContaining({ kind: 'required' }),
    ]);
  });
});

describe('board mapping', () => {
  const base = {
    creator: 'alice',
    created: '2026-10-01T00:00:00',
    updated: '2026-10-01T00:00:00',
  };
  const DTO: KanbanBoardDto = {
    ...base,
    id: 'board-1',
    name: 'Team board',
    description: null,
    workflowId: 'workflow-1',
    projectId: 'project-1',
    filterString: 'type:BUG,TASK',
    visibleStateIds: null,
    columnSettings: [
      { stateId: 'todo', wipLimit: 3 },
      { stateId: 'doing', wipLimit: null },
    ],
    swimlanes: [
      {
        ...base,
        id: 'lane-2',
        name: 'Bugs',
        filterString: 'type:BUG',
        position: 5,
      },
      {
        ...base,
        id: 'lane-1',
        name: 'Urgent',
        filterString: 'priority:URGENT',
        position: 2,
      },
    ],
  };

  it('reads the settings of a board', () => {
    expect(toBoardSettings(DTO)).toEqual({
      name: 'Team board',
      description: '',
      filterString: 'type:BUG,TASK',
      visibleStateIds: [],
      swimlanes: [
        {
          id: 'lane-1',
          name: 'Urgent',
          filterString: 'priority:URGENT',
          position: 0,
        },
        { id: 'lane-2', name: 'Bugs', filterString: 'type:BUG', position: 1 },
      ],
      wipLimits: { todo: 3 },
    });
  });

  it('reads a board without a filter as showing all issues', () => {
    expect(toBoardSettings({ ...DTO, filterString: null }).filterString).toBe(
      ''
    );
  });

  it('creates a board in the workflow of the project', () => {
    expect(toCreateBoard(BOARD, 'workflow-1')).toEqual({
      name: 'Team board',
      description: 'Daily work',
      workflowId: 'workflow-1',
      filterString: 'assignee:alice',
      visibleStateIds: ['todo', 'done'],
      columnSettings: [{ stateId: 'todo', wipLimit: 5 }],
      swimlanes: [
        { name: 'Bugs', filterString: 'type:BUG', position: 1 },
        { name: 'Urgent', filterString: 'priority:HIGH', position: 0 },
      ],
    });
  });

  it('replaces all settings of a board on update', () => {
    expect(
      toUpdateBoard({
        ...BOARD,
        filterString: 'priority:HIGH',
        visibleStateIds: [],
        swimlanes: [{ name: 'New', filterString: 'type:TASK', position: 0 }],
        wipLimits: {},
      })
    ).toEqual({
      name: 'Team board',
      description: 'Daily work',
      filterString: 'priority:HIGH',
      visibleStateIds: [],
      columnSettings: [],
      swimlanes: [
        { id: null, name: 'New', filterString: 'type:TASK', position: 0 },
      ],
    });
  });

  it('removes the filter of a board on update if it is cleared', () => {
    expect(toUpdateBoard({ ...BOARD, filterString: '' }).filterString).toBe('');
  });
});
