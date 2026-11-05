import { WorkflowDto } from '@vuestra/projects/api';
import { findRoots, layoutWorkflow, rankNodes } from './workflow-layout';

const base = { creator: 'me', created: '', updated: '' };

function workflow(
  states: [id: string, position?: number][],
  transitions: [from: string, to: string][]
): WorkflowDto {
  return {
    ...base,
    id: 'wf',
    name: 'Workflow',
    standard: false,
    states: states.map(([id, position]) => ({
      ...base,
      id,
      name: id,
      position,
      category: 'TODO',
    })),
    transitions: transitions.map(([fromStateId, toStateId]) => ({
      ...base,
      name: `${fromStateId} → ${toStateId}`,
      fromStateId,
      toStateId,
    })),
  };
}

describe('rankNodes', () => {
  it('ranks by distance from the roots', () => {
    const ranks = rankNodes(
      ['todo', 'doing', 'review', 'done'],
      [
        { from: 'todo', to: 'doing' },
        { from: 'doing', to: 'review' },
        { from: 'review', to: 'done' },
        { from: 'doing', to: 'done' },
      ],
      ['todo']
    );

    expect(Object.fromEntries(ranks)).toEqual({
      todo: 0,
      doing: 1,
      review: 2,
      done: 2,
    });
  });

  it('keeps the shortest distance in cycles', () => {
    const ranks = rankNodes(
      ['todo', 'doing', 'done'],
      [
        { from: 'todo', to: 'doing' },
        { from: 'doing', to: 'done' },
        { from: 'done', to: 'todo' },
      ],
      ['todo']
    );

    expect(Object.fromEntries(ranks)).toEqual({ todo: 0, doing: 1, done: 2 });
  });

  it('ranks unreachable nodes after the reachable ones', () => {
    const ranks = rankNodes(
      ['todo', 'doing', 'orphan'],
      [{ from: 'todo', to: 'doing' }],
      ['todo']
    );

    expect(ranks.get('orphan')).toBe(2);
  });
});

describe('findRoots', () => {
  it('returns nodes without incoming edges', () => {
    expect(
      findRoots(
        ['a', 'b', 'c'],
        [
          { from: 'a', to: 'b' },
          { from: 'b', to: 'b' },
        ]
      )
    ).toEqual(['a', 'c']);
  });

  it('falls back to the first node when everything is a cycle', () => {
    expect(
      findRoots(
        ['a', 'b'],
        [
          { from: 'a', to: 'b' },
          { from: 'b', to: 'a' },
        ]
      )
    ).toEqual(['a']);
  });
});

describe('layoutWorkflow', () => {
  it('shows the name and category of each state', () => {
    const states = workflow([['todo'], ['done']], [['todo', 'done']]);
    states.states[1].category = 'DONE';

    const { nodes } = layoutWorkflow(states);

    expect(
      nodes.filter(node => node.type === 'state').map(node => node.data)
    ).toEqual([
      { label: 'todo', category: 'TODO' },
      { label: 'done', category: 'DONE' },
    ]);
  });

  it('places states in columns by rank and connects start and end', () => {
    const { nodes, edges } = layoutWorkflow(
      workflow(
        [
          ['done', 2],
          ['todo', 0],
          ['doing', 1],
          ['blocked', 3],
        ],
        [
          ['todo', 'doing'],
          ['todo', 'blocked'],
          ['doing', 'done'],
          ['blocked', 'doing'],
        ]
      )
    );
    const x = (id: string) => nodes.find(node => node.id === id)?.position.x;
    const y = (id: string) => nodes.find(node => node.id === id)?.position.y;

    expect(x('todo')).toBeLessThan(x('doing') ?? 0);
    expect(x('doing')).toBe(x('blocked'));
    expect(y('doing')).toBeLessThan(y('blocked') ?? 0);
    expect(x('done')).toBeGreaterThan(x('doing') ?? 0);
    expect(x('end')).toBeGreaterThan(x('done') ?? 0);
    expect(nodes.every(node => node.draggable === false)).toBe(true);

    expect(edges.map(edge => `${edge.source}->${edge.target}`)).toEqual([
      'start->todo',
      'todo->doing',
      'todo->blocked',
      'doing->done',
      'blocked->doing',
      'done->end',
    ]);
  });

  it('starts cyclic workflows at the lowest position', () => {
    const { edges } = layoutWorkflow(
      workflow(
        [
          ['doing', 1],
          ['todo', 0],
        ],
        [
          ['todo', 'doing'],
          ['doing', 'todo'],
        ]
      )
    );

    expect(edges.filter(edge => edge.source === 'start')).toHaveLength(1);
    expect(edges.find(edge => edge.source === 'start')?.target).toBe('todo');
  });
});
