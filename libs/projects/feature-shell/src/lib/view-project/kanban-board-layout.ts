import { BoardColumn, BoardSwimlane } from '@eam-js/components/board';
import { KanbanBoardDto, WorkflowDto } from '@eam-js/projects/api';

/** Lane of the issues that belong to no swimlane of the board. */
export const DEFAULT_SWIMLANE_ID = 'default';

/**
 * Columns of a board: the visible workflow states in workflow order with their
 * WIP limits. Without visible states, all states are shown.
 */
export function kanbanColumns(
  board: Pick<KanbanBoardDto, 'visibleStateIds' | 'columnSettings'>,
  workflow: Pick<WorkflowDto, 'states'>
): BoardColumn[] {
  const visible = board.visibleStateIds?.length
    ? new Set(board.visibleStateIds)
    : null;
  const wipLimits = new Map(
    (board.columnSettings ?? []).map(setting => [
      setting.stateId,
      setting.wipLimit,
    ])
  );

  return sortByPosition(workflow.states)
    .filter(state => !visible || visible.has(state.id))
    .map(state => ({
      id: state.id,
      title: state.name,
      color: state.color,
      wipLimit: wipLimits.get(state.id) ?? null,
    }));
}

/**
 * Whether the workflow allows moving an issue from one state to another, i.e.
 * it has a transition between them.
 */
export function isKanbanTransition(
  workflow: Pick<WorkflowDto, 'transitions'>,
  fromStateId: string,
  toStateId: string
): boolean {
  return workflow.transitions.some(
    transition =>
      transition.fromStateId === fromStateId &&
      transition.toStateId === toStateId
  );
}

/**
 * Rows of a board: its swimlanes in order followed by the default lane, or
 * none for a board without swimlanes.
 */
export function kanbanSwimlanes(
  board: Pick<KanbanBoardDto, 'swimlanes'>,
  defaultTitle: string
): BoardSwimlane[] {
  const swimlanes = sortByPosition(board.swimlanes ?? []);
  if (swimlanes.length === 0) {
    return [];
  }

  return [
    ...swimlanes.map(swimlane => ({ id: swimlane.id, title: swimlane.name })),
    { id: DEFAULT_SWIMLANE_ID, title: defaultTitle },
  ];
}

/**
 * Row of an issue in the given swimlane: that swimlane if the board has it, the
 * default lane otherwise, or `null` for a board without swimlanes.
 */
export function kanbanSwimlaneOf(
  board: Pick<KanbanBoardDto, 'swimlanes'>,
  swimlaneId: string | null | undefined
): string | null {
  const swimlanes = board.swimlanes ?? [];
  if (swimlanes.length === 0) {
    return null;
  }

  return swimlaneId && swimlanes.some(swimlane => swimlane.id === swimlaneId)
    ? swimlaneId
    : DEFAULT_SWIMLANE_ID;
}

function sortByPosition<T extends { position?: number | null }>(
  items: readonly T[]
): T[] {
  return [...items].sort(
    (a, b) =>
      (a.position ?? Number.MAX_SAFE_INTEGER) -
      (b.position ?? Number.MAX_SAFE_INTEGER)
  );
}
