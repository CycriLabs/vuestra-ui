export interface BoardColumn {
  readonly id: string;
  readonly title: string;
  /** Any CSS color, e.g. of a workflow state. */
  readonly color?: string | null;
  /** Number of cards above which the column is marked as a warning. */
  readonly wipLimit?: number | null;
}

export interface BoardSwimlane {
  readonly id: string;
  readonly title: string;
}

/** A column within a swimlane. */
export interface BoardCell {
  readonly columnId: string;
  /** `null` on a board without swimlanes. */
  readonly swimlaneId: string | null;
}

export interface BoardMove<T> {
  readonly item: T;
  readonly from: BoardCell;
  readonly to: BoardCell;
  /** Index of the item in the target cell. */
  readonly index: number;
  readonly previousIndex: number;
  /** Moves the card back to where it was, e.g. when saving the move fails. */
  readonly revert: () => void;
}

export type BoardDropPredicate<T> = (
  item: T,
  to: BoardCell,
  from: BoardCell
) => boolean;
