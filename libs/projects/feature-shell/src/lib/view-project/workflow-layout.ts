import { WorkflowDto, WorkflowStateDto } from '@vuestra/projects/api';
import { Edge, Node } from 'ng-diagram';
import { WorkflowStateNodeData } from './workflow-ui';

export interface WorkflowGraphEdge {
  from: string;
  to: string;
}

const START_X = 100;
const TOP_Y = 130;
/** Space between the start/end circles and the adjacent state column. */
const CIRCLE_GAP = 100;
/** Matches the card width of WorkflowStateNode. */
const STATE_WIDTH = 250;
const COLUMN_WIDTH = STATE_WIDTH + 80;
const ROW_HEIGHT = 110;
/** Vertical offset aligning a start/end circle with the middle of a state card. */
const CIRCLE_OFFSET_Y = 20;

/**
 * Ranks each node by its distance from the roots, following the edges (breadth-first).
 * Nodes that can't be reached from a root are ranked after all reachable ones.
 */
export function rankNodes(
  ids: string[],
  edges: WorkflowGraphEdge[],
  roots: string[]
): Map<string, number> {
  const known = new Set(ids);
  const ranks = new Map<string, number>();
  const queue = roots.filter(id => known.has(id));
  queue.forEach(id => ranks.set(id, 0));

  for (let i = 0; i < queue.length; i++) {
    const rank = ranks.get(queue[i]) ?? 0;
    for (const edge of edges) {
      if (edge.from === queue[i] && known.has(edge.to) && !ranks.has(edge.to)) {
        ranks.set(edge.to, rank + 1);
        queue.push(edge.to);
      }
    }
  }

  const unreachableRank = Math.max(-1, ...ranks.values()) + 1;
  ids
    .filter(id => !ranks.has(id))
    .forEach(id => ranks.set(id, unreachableRank));
  return ranks;
}

/** Nodes without an incoming edge from another node; falls back to the first node if everything is part of a cycle. */
export function findRoots(ids: string[], edges: WorkflowGraphEdge[]): string[] {
  const targets = new Set(
    edges.filter(edge => edge.from !== edge.to).map(edge => edge.to)
  );
  const roots = ids.filter(id => !targets.has(id));
  return roots.length > 0 ? roots : ids.slice(0, 1);
}

/** Converts a persisted workflow into a left-to-right diagram, one column per rank. */
export function layoutWorkflow(workflow: WorkflowDto): {
  nodes: Node[];
  edges: Edge[];
} {
  const states = [...workflow.states].sort(
    (a, b) =>
      (a.position ?? Number.MAX_SAFE_INTEGER) -
      (b.position ?? Number.MAX_SAFE_INTEGER)
  );
  const ids = states.map(state => state.id);
  const transitions: WorkflowGraphEdge[] = workflow.transitions.map(
    transition => ({ from: transition.fromStateId, to: transition.toStateId })
  );

  // the lowest position is the state following the start node, see onSave of the editor
  const roots = [
    ...new Set([...ids.slice(0, 1), ...findRoots(ids, transitions)]),
  ];
  const ranks = rankNodes(ids, transitions, roots);
  const lastRank = Math.max(-1, ...ranks.values());

  const columnX = (rank: number) => START_X + CIRCLE_GAP + rank * COLUMN_WIDTH;
  const rowsPerRank = new Map<number, number>();
  const stateNodes: Node<WorkflowStateNodeData>[] = states.map(
    (state: WorkflowStateDto) => {
      const rank = ranks.get(state.id) ?? 0;
      const row = rowsPerRank.get(rank) ?? 0;
      rowsPerRank.set(rank, row + 1);
      return {
        id: state.id,
        type: 'state',
        draggable: false,
        position: { x: columnX(rank), y: TOP_Y + row * ROW_HEIGHT },
        data: { label: state.name, category: state.category },
      };
    }
  );

  const circleY = TOP_Y + CIRCLE_OFFSET_Y;
  const nodes: Node[] = [
    {
      id: 'start',
      type: 'start',
      draggable: false,
      position: { x: START_X, y: circleY },
      data: {},
    },
    ...stateNodes,
    {
      id: 'end',
      type: 'end',
      draggable: false,
      position: {
        x: columnX(lastRank) + STATE_WIDTH + CIRCLE_GAP,
        y: circleY,
      },
      data: {},
    },
  ];

  const sources = new Set(transitions.map(transition => transition.from));
  const edges: Edge[] = [
    ...roots.map(id => connect(`start-${id}`, 'start', id)),
    ...transitions.map((transition, index) =>
      connect(`transition-${index}`, transition.from, transition.to)
    ),
    ...ids
      .filter(id => !sources.has(id))
      .map(id => connect(`end-${id}`, id, 'end')),
  ];

  return { nodes, edges };
}

function connect(id: string, source: string, target: string): Edge {
  return {
    id,
    source,
    sourcePort: 'port-right',
    target,
    targetPort: 'port-left',
    targetArrowhead: 'ng-diagram-arrow',
    data: {},
  };
}
