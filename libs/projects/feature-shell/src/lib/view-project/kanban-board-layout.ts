import { BoardColumn, BoardSwimlane } from '@vuestra/pro/board';
import {
  KanbanBoardDto,
  WorkflowDto,
  WorkflowStateCategory,
} from '@vuestra/projects/api';

/** Lane of the issues that belong to no swimlane of the board. */
export const DEFAULT_SWIMLANE_ID = 'default';

/**
 * Column of the issues whose state isn't one of the workflow, e.g. after the
 * project got another workflow.
 */
export const OTHER_STATES_COLUMN_ID = 'other-states';

/** Dot color of a column by the category of its state, as on state labels. */
const CATEGORY_COLORS: Record<WorkflowStateCategory, string> = {
  TODO: 'var(--muted-foreground)',
  IN_PROGRESS: 'var(--info)',
  DONE: 'var(--success)',
};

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
      color: state.color || CATEGORY_COLORS[state.category ?? 'TODO'],
      wipLimit: wipLimits.get(state.id) ?? null,
    }));
}

/**
 * Column of an issue: its state, or the column of other states if the state
 * isn't one of the workflow.
 */
export function kanbanColumnOf(
  workflow: Pick<WorkflowDto, 'states'>,
  stateId: string | null | undefined
): string {
  return stateId && workflow.states.some(state => state.id === stateId)
    ? stateId
    : OTHER_STATES_COLUMN_ID;
}

/**
 * The columns followed by the column of other states if an issue is in a state
 * outside the workflow; otherwise the board would leave such issues out. Its
 * issues can't be moved, the workflow has no transition from their state.
 */
export function withOtherStatesColumn(
  columns: BoardColumn[],
  workflow: Pick<WorkflowDto, 'states'>,
  stateIds: readonly (string | null | undefined)[],
  title: string
): BoardColumn[] {
  const other = stateIds.some(
    stateId => kanbanColumnOf(workflow, stateId) === OTHER_STATES_COLUMN_ID
  );
  return other ? [...columns, { id: OTHER_STATES_COLUMN_ID, title }] : columns;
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
