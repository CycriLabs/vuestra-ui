import { BoardCell, BoardColumn, BoardSwimlane } from './board-models';

export interface CellView {
  /** DOM id of the drop list, also the key of its items. */
  readonly id: string;
  readonly column: BoardColumn;
  readonly cell: BoardCell;
  readonly label: string;
}

export interface LaneView {
  /** `null` for the single row of a board without swimlanes. */
  readonly id: string | null;
  readonly title: string;
  readonly cells: readonly CellView[];
  /** Ids of the drop lists a card of this lane can be dropped into. */
  readonly connectedTo: string[];
}

export function boardLanes(
  boardId: string,
  columns: readonly BoardColumn[],
  swimlanes: readonly BoardSwimlane[],
  swimlaneChange: boolean
): LaneView[] {
  const lanes = swimlanes.length ? swimlanes : [{ id: null, title: '' }];
  const views = lanes.map((lane, laneIndex) => ({
    ...lane,
    cells: columns.map((column, columnIndex) => ({
      id: `${boardId}-${laneIndex}-${columnIndex}`,
      column,
      cell: { columnId: column.id, swimlaneId: lane.id },
      label: lane.id === null ? column.title : `${lane.title}, ${column.title}`,
    })),
  }));
  const all = views.flatMap(lane => lane.cells.map(view => view.id));
  return views.map(lane => ({
    ...lane,
    connectedTo: swimlaneChange ? all : lane.cells.map(view => view.id),
  }));
}

/** Items per cell id, in the order of `items`; items in no cell are left out. */
export function groupItems<T>(
  lanes: readonly LaneView[],
  items: readonly T[],
  cellOf: (item: T) => BoardCell
): Map<string, readonly T[]> {
  const cells = new Map<string, T[]>();
  const byKey = new Map<string, T[]>();
  for (const view of lanes.flatMap(lane => lane.cells)) {
    const cellItems: T[] = [];
    cells.set(view.id, cellItems);
    byKey.set(cellKey(view.cell), cellItems);
  }
  for (const item of items) {
    byKey.get(cellKey(cellOf(item)))?.push(item);
  }
  return cells;
}

/** Number of items per key, e.g. per column. */
export function countItems(
  lanes: readonly LaneView[],
  cells: ReadonlyMap<string, readonly unknown[]>,
  keyOf: (view: CellView) => string | null
): Map<string | null, number> {
  const counts = new Map<string | null, number>();
  for (const view of lanes.flatMap(lane => lane.cells)) {
    const key = keyOf(view);
    const count = cells.get(view.id)?.length ?? 0;
    counts.set(key, (counts.get(key) ?? 0) + count);
  }
  return counts;
}

/** Moves an item between or within cells, returning new arrays. */
export function moveItem<T>(
  cells: ReadonlyMap<string, readonly T[]>,
  sourceId: string,
  targetId: string,
  previousIndex: number,
  currentIndex: number
): Map<string, readonly T[]> {
  const next = new Map(cells);
  const source = [...(cells.get(sourceId) ?? [])];
  const target =
    sourceId === targetId ? source : [...(cells.get(targetId) ?? [])];
  const [item] = source.splice(previousIndex, 1);
  target.splice(currentIndex, 0, item);
  next.set(sourceId, source);
  next.set(targetId, target);
  return next;
}

export function isSameCell(a: BoardCell, b: BoardCell): boolean {
  return a.columnId === b.columnId && a.swimlaneId === b.swimlaneId;
}

function cellKey(cell: BoardCell): string {
  return JSON.stringify([cell.swimlaneId, cell.columnId]);
}
