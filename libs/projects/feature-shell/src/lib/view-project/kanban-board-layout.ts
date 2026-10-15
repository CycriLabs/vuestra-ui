import { BoardColumn, BoardSwimlane } from '@eam-js/components/board';
import {
  IssueDto,
  KanbanBoardDto,
  KanbanBoardSwimlaneDto,
  WorkflowDto,
} from '@eam-js/projects/api';

/** Lane of the issues that match no swimlane filter. */
export const DEFAULT_SWIMLANE_ID = 'default';

/** Issue fields a swimlane filter can match. */
export type KanbanFilterableIssue = Pick<
  IssueDto,
  'assignee' | 'priority' | 'type'
>;

const FILTERABLE_FIELDS = new Map<
  string,
  (issue: KanbanFilterableIssue) => string | undefined
>([
  ['assignee', issue => issue.assignee],
  ['priority', issue => issue.priority],
  ['type', issue => issue.type],
]);

/**
 * Columns of a board: the visible workflow states in workflow order. Without
 * visible states, all states are shown.
 */
export function kanbanColumns(
  board: Pick<KanbanBoardDto, 'visibleStateIds'>,
  workflow: Pick<WorkflowDto, 'states'>
): BoardColumn[] {
  const visible = board.visibleStateIds?.length
    ? new Set(board.visibleStateIds)
    : null;

  return sortByPosition(workflow.states)
    .filter(state => !visible || visible.has(state.id))
    .map(state => ({ id: state.id, title: state.name, color: state.color }));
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
 * Id of the first swimlane whose filter matches the issue, the default lane
 * if none does, or `null` for a board without swimlanes.
 */
export function kanbanSwimlaneOf(
  board: Pick<KanbanBoardDto, 'swimlanes'>,
  issue: KanbanFilterableIssue
): string | null {
  const swimlanes = sortByPosition(board.swimlanes ?? []);
  if (swimlanes.length === 0) {
    return null;
  }

  return (
    swimlanes.find(swimlane => matchesFilter(issue, swimlane.filterString))
      ?.id ?? DEFAULT_SWIMLANE_ID
  );
}

/**
 * Whether the issue matches all `field:value` terms of a filter string, e.g.
 * `type:BUG priority:HIGH`. Values are compared case-insensitively; terms on
 * unknown fields never match.
 */
export function matchesFilter(
  issue: KanbanFilterableIssue,
  filterString: KanbanBoardSwimlaneDto['filterString']
): boolean {
  return filterString
    .trim()
    .split(/\s+/)
    .filter(term => term.length > 0)
    .every(term => {
      const separator = term.indexOf(':');
      const field = FILTERABLE_FIELDS.get(
        term.slice(0, separator).toLowerCase()
      );
      const value = field?.(issue);
      return (
        separator > 0 &&
        value !== undefined &&
        value.toLowerCase() === term.slice(separator + 1).toLowerCase()
      );
    });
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
