import { CdkDrag, CdkDragDrop, CdkDropList } from '@angular/cdk/drag-drop';
import { CdkScrollable } from '@angular/cdk/scrolling';
import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  Component,
  computed,
  contentChild,
  input,
  linkedSignal,
  model,
  output,
  signal,
} from '@angular/core';
import { Icon } from '@vuestra/components/icon';
import { VpBoardCardDef } from './board-card-def';
import {
  boardLanes,
  countItems,
  groupItems,
  isSameCell,
  LaneView,
  moveItem,
} from './board-layout';
import {
  BoardCell,
  BoardColumn,
  BoardDropPredicate,
  BoardMove,
  BoardSwimlane,
} from './board-models';

interface Drag<T> {
  readonly item: T;
  readonly from: BoardCell;
}

let nextId = 0;

/**
 * Columns of cards that can be moved by drag & drop, e.g. a Kanban board.
 *
 * Each item is placed into the column returned by `columnOf` and, with
 * `swimlanes`, into the lane returned by `swimlaneOf`; items matching no column
 * or lane aren't shown. The column color is shown as a dot in its header. A drop moves the card right away and emits `moved`;
 * set `items` to a new array to persist the move, or call its `revert` to undo
 * it, e.g. when saving it fails.
 *
 * @example
 * <vp-board
 *   [columnOf]="stateOf"
 *   [columns]="states"
 *   [items]="issues"
 *   [canDrop]="isAllowedTransition"
 *   (moved)="move($event)"
 * >
 *   <ng-template let-issue vpBoardCard>{{ issue.title }}</ng-template>
 * </vp-board>
 */
@Component({
  selector: 'vp-board',
  imports: [CdkDrag, CdkDropList, Icon, NgTemplateOutlet],
  template: `
    <div class="grid w-max min-w-full gap-x-3" [style]="gridStyle()">
      @for (column of columns(); track column.id) {
        <div
          class="bg-background sticky top-0 z-10 pb-2 transition-opacity"
          role="columnheader"
          [class.opacity-40]="blockedColumns().has(column.id)"
        >
          <div
            class="vp-board-header flex h-9 items-center gap-2 rounded-[12px] px-[10px] text-sm font-medium"
            [class.bg-muted]="!isOverLimit(column)"
            [class.vp-board-over-limit]="isOverLimit(column)"
          >
            @if (column.color) {
              <span
                aria-hidden="true"
                class="vp-board-dot size-2 shrink-0 rounded-full"
                [style.background-color]="column.color"
              ></span>
            }
            <span class="truncate">{{ column.title }}</span>
            <span
              class="shrink-0 text-xs tabular-nums"
              [class.font-semibold]="isOverLimit(column)"
              [class.text-muted-foreground]="!isOverLimit(column)"
            >
              {{ columnCounts().get(column.id) ?? 0 }}
              @if (column.wipLimit !== null && column.wipLimit !== undefined) {
                / {{ column.wipLimit }}
              }
            </span>
            @if (addLabel() && canAdd()(column)) {
              <button
                class="text-muted-foreground hover:bg-background hover:text-foreground ms-auto flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md"
                type="button"
                [attr.aria-label]="addLabel() + ', ' + column.title"
                [title]="addLabel()"
                (click)="add.emit(column)"
              >
                <vx-icon size="s">add</vx-icon>
              </button>
            }
          </div>
        </div>
      }

      @for (lane of lanes(); track lane.id) {
        @if (lane.id !== null) {
          <button
            class="hover:bg-muted col-span-full mb-2 flex cursor-pointer items-center gap-1 rounded-lg px-1 py-1 text-left text-sm font-medium"
            type="button"
            [attr.aria-expanded]="!isCollapsed(lane)"
            (click)="toggleSwimlane(lane)"
          >
            <vx-icon size="s">
              {{ isCollapsed(lane) ? 'chevron_right' : 'expand_more' }}
            </vx-icon>
            {{ lane.title }}
            <span class="text-muted-foreground text-xs tabular-nums">
              {{ laneCounts().get(lane.id) ?? 0 }}
            </span>
          </button>
        }

        @if (!isCollapsed(lane)) {
          @for (view of lane.cells; track view.id) {
            <div
              cdkDropList
              class="vp-board-cell mb-2 flex min-h-20 flex-col gap-2 rounded-[12px] p-[10px] transition-opacity"
              role="list"
              [attr.aria-label]="view.label"
              [cdkDropListConnectedTo]="lane.connectedTo"
              [cdkDropListData]="view.cell"
              [cdkDropListDisabled]="disabled()"
              [cdkDropListEnterPredicate]="canEnter"
              [class.bg-muted]="!isOverLimit(view.column)"
              [class.vp-board-blocked]="blockedCells().has(view.id)"
              [class.vp-board-over-limit]="isOverLimit(view.column)"
              [id]="view.id"
              (cdkDropListDropped)="onDrop($event)"
            >
              @if (emptyLabel() && !cells().get(view.id)?.length) {
                <div
                  class="vp-board-empty text-muted-foreground flex min-h-14 items-center justify-center rounded-[10px] border border-dashed text-xs"
                >
                  {{ emptyLabel() }}
                </div>
              }
              @for (item of cells().get(view.id); track trackItem(item)) {
                <div
                  cdkDrag
                  cdkDragPreviewClass="vp-board-preview"
                  role="listitem"
                  [cdkDragData]="item"
                  [class.cursor-grab]="!disabled()"
                  (cdkDragEnded)="dragging.set(null)"
                  (cdkDragStarted)="dragging.set({ item, from: view.cell })"
                >
                  @if (card(); as card) {
                    <ng-container
                      *ngTemplateOutlet="
                        card.templateRef;
                        context: { $implicit: item, item: item }
                      "
                    />
                  }
                </div>
              }
            </div>
          }
        }
      }
    </div>
  `,
  styles: `
    /* a light tint of the warning color; a faint one on a dark page */
    .vp-board-over-limit {
      background-color: var(--warning-50);
    }

    .vp-board-header.vp-board-over-limit {
      color: var(--warning-900);
    }

    :host-context(.dark) .vp-board-over-limit {
      background-color: color-mix(
        in oklab,
        var(--warning-500) 15%,
        transparent
      );
    }

    :host-context(.dark) .vp-board-header.vp-board-over-limit {
      color: var(--warning-200);
    }

    .vp-board-blocked {
      opacity: 0.4;
      background-image: repeating-linear-gradient(
        -45deg,
        transparent 0 8px,
        var(--border) 8px 10px
      );
    }

    /* the placeholder of the dragged card takes its place */
    .vp-board-cell.cdk-drop-list-dragging .vp-board-empty,
    .vp-board-cell.cdk-drop-list-receiving .vp-board-empty {
      display: none;
    }

    .cdk-drag-placeholder {
      opacity: 0.4;
    }

    .vp-board-preview {
      box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.15);
      cursor: grabbing;
    }

    .cdk-drag-animating,
    .vp-board-cell.cdk-drop-list-dragging .cdk-drag:not(.cdk-drag-placeholder) {
      transition: transform 200ms cubic-bezier(0, 0, 0.2, 1);
    }
  `,
  host: {
    class: 'block overflow-auto',
  },
  hostDirectives: [CdkScrollable],
})
export class VpBoard<T> {
  private readonly id = `vp-board-${nextId++}`;

  readonly columns = input.required<readonly BoardColumn[]>();
  readonly items = input.required<readonly T[]>();
  /** Id of the column an item is shown in. */
  readonly columnOf = input.required<(item: T) => string>();
  /** Rows across all columns; without them, the board has a single row. */
  readonly swimlanes = input<readonly BoardSwimlane[]>([]);
  /** Id of the swimlane an item is shown in. */
  readonly swimlaneOf = input<(item: T) => string | null>(() => null);
  /** Identity of an item while it's rendered; the item itself by default. */
  readonly trackBy = input<(item: T) => unknown>(item => item);
  /** Whether an item may be dropped into a cell other than its own. */
  readonly canDrop = input<BoardDropPredicate<T>>(() => true);
  /** Allows moving cards into another swimlane. */
  readonly swimlaneChange = input(false, { transform: booleanAttribute });
  /** Disables drag & drop, e.g. for a read-only board. */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Shown in a cell without cards, e.g. "No issues". */
  readonly emptyLabel = input<string>();
  /**
   * Accessible name of a button in the column header emitting `add`, e.g. to
   * create a card in the column. Without it, no button is shown.
   */
  readonly addLabel = input<string>();
  /** Columns that get the button of `addLabel`; all by default. */
  readonly canAdd = input<(column: BoardColumn) => boolean>(() => true);
  /** Ids of the collapsed swimlanes. */
  readonly collapsedSwimlanes = model<readonly string[]>([]);

  readonly moved = output<BoardMove<T>>();
  /** The column whose button of `addLabel` was clicked. */
  readonly add = output<BoardColumn>();

  protected readonly card = contentChild(VpBoardCardDef);

  protected readonly gridStyle = computed(
    () =>
      `grid-template-columns: repeat(${this.columns().length}, minmax(16rem, 1fr))`
  );

  protected readonly lanes = computed(() =>
    boardLanes(this.id, this.columns(), this.swimlanes(), this.swimlaneChange())
  );

  /** Items per cell, moved locally on a drop until `items` changes. */
  protected readonly cells = linkedSignal(() => {
    const columnOf = this.columnOf();
    const swimlaneOf = this.swimlaneOf();
    const lanes = this.swimlanes().length > 0;
    return groupItems(this.lanes(), this.items(), item => ({
      columnId: columnOf(item),
      swimlaneId: lanes ? swimlaneOf(item) : null,
    }));
  });

  protected readonly columnCounts = computed(() =>
    countItems(this.lanes(), this.cells(), view => view.column.id)
  );
  protected readonly laneCounts = computed(() =>
    countItems(this.lanes(), this.cells(), view => view.cell.swimlaneId)
  );

  protected readonly dragging = signal<Drag<T> | null>(null);

  /** Cells the dragged item can't be dropped into. */
  protected readonly blockedCells = computed(() => {
    const drag = this.dragging();
    const views = this.lanes().flatMap(lane => lane.cells);
    return new Set(
      drag
        ? views
            .filter(view => !this.accepts(drag, view.cell))
            .map(view => view.id)
        : []
    );
  });

  /** Columns the dragged item can't be dropped into within its swimlane. */
  protected readonly blockedColumns = computed(() => {
    const drag = this.dragging();
    return new Set(
      drag
        ? this.columns()
            .filter(
              column =>
                !this.accepts(drag, {
                  columnId: column.id,
                  swimlaneId: drag.from.swimlaneId,
                })
            )
            .map(column => column.id)
        : []
    );
  });

  protected readonly canEnter = (
    drag: CdkDrag<T>,
    drop: CdkDropList<BoardCell>
  ): boolean => {
    const from = this.dragging()?.from;
    return !from || this.accepts({ item: drag.data, from }, drop.data);
  };

  protected trackItem(item: T): unknown {
    return this.trackBy()(item);
  }

  protected isOverLimit(column: BoardColumn): boolean {
    return (
      column.wipLimit !== null &&
      column.wipLimit !== undefined &&
      (this.columnCounts().get(column.id) ?? 0) > column.wipLimit
    );
  }

  protected isCollapsed(lane: LaneView): boolean {
    return lane.id !== null && this.collapsedSwimlanes().includes(lane.id);
  }

  protected toggleSwimlane(lane: LaneView) {
    const id = lane.id;
    if (id === null) {
      return;
    }
    this.collapsedSwimlanes.update(ids =>
      ids.includes(id) ? ids.filter(other => other !== id) : [...ids, id]
    );
  }

  protected onDrop(event: CdkDragDrop<BoardCell, BoardCell, T>) {
    this.dragging.set(null);
    const { previousContainer, container, previousIndex, currentIndex } = event;
    if (previousContainer === container && previousIndex === currentIndex) {
      return;
    }

    this.cells.update(cells =>
      moveItem(
        cells,
        previousContainer.id,
        container.id,
        previousIndex,
        currentIndex
      )
    );
    const item = event.item.data;
    const key = this.trackItem(item);
    this.moved.emit({
      item,
      from: previousContainer.data,
      to: container.data,
      index: currentIndex,
      previousIndex,
      revert: () =>
        this.cells.update(cells => {
          const index =
            cells
              .get(container.id)
              ?.findIndex(other => this.trackItem(other) === key) ?? -1;
          return index < 0
            ? cells
            : moveItem(
                cells,
                container.id,
                previousContainer.id,
                index,
                previousIndex
              );
        }),
    });
  }

  private accepts({ item, from }: Drag<T>, to: BoardCell): boolean {
    if (isSameCell(from, to)) {
      return true;
    }
    if (from.swimlaneId !== to.swimlaneId && !this.swimlaneChange()) {
      return false;
    }
    return this.canDrop()(item, to, from);
  }
}
