/** Identity function for a row, used to compare rows across refetches. */
export type RowIdFn<T> = (row: T) => unknown;

/**
 * Keeps track of the selected rows of a table. Rows are compared by the id
 * `rowId` returns, so a row stays selected when the data is refetched.
 */
export class SelectionModel<T> {
  private readonly ids: ReadonlySet<unknown>;

  constructor(
    private readonly selected: readonly T[],
    private readonly rowId?: RowIdFn<T>
  ) {
    this.ids = new Set(selected.map(row => this.idOf(row)));
  }

  idOf(row: T): unknown {
    return this.rowId ? this.rowId(row) : row;
  }

  isSelected(row: T): boolean {
    return this.ids.has(this.idOf(row));
  }

  /** Returns the new selection after checking or unchecking `row`. */
  toggle(row: T, checked: boolean): T[] {
    const id = this.idOf(row);
    const remaining = this.selected.filter(
      candidate => this.idOf(candidate) !== id
    );

    return checked ? [...remaining, row] : remaining;
  }
}
