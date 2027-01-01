import { CdkTrapFocus } from '@angular/cdk/a11y';
import {
  CdkDrag,
  CdkDragDrop,
  CdkDragHandle,
  CdkDropList,
} from '@angular/cdk/drag-drop';
import { CdkConnectedOverlay, ConnectedPosition } from '@angular/cdk/overlay';
import {
  afterNextRender,
  Component,
  ElementRef,
  inject,
  Injector,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { TranslocoPipe } from '@vuestra/core/i18n';
import { Button } from '../button';
import { Checkbox } from '../checkbox';
import { Icon } from '../icon';
import { TableStore } from './table-store';

const ABOVE = { originY: 'top', overlayY: 'bottom', offsetY: -4 } as const;
const BELOW = { originY: 'bottom', overlayY: 'top', offsetY: 4 } as const;
const START = { originX: 'start', overlayX: 'start' } as const;
const END = { originX: 'end', overlayX: 'end' } as const;
// opened from the footer, so above the button first
const POSITIONS: ConnectedPosition[] = [
  { ...START, ...ABOVE },
  { ...END, ...ABOVE },
  { ...START, ...BELOW },
  { ...END, ...BELOW },
];

let nextId = 0;

/**
 * A button that opens the columns of a {@link TableStore}: shows or hides
 * a column with its checkbox and moves it by dragging its handle, or with the
 * up and down keys while the handle has the focus. Shown by `vx-data-table`
 * in its footer.
 */
@Component({
  selector: 'vx-table-columns',
  imports: [
    Button,
    CdkConnectedOverlay,
    CdkDrag,
    CdkDragHandle,
    CdkDropList,
    CdkTrapFocus,
    Checkbox,
    Icon,
    TranslocoPipe,
  ],
  template: `
    <button
      #trigger
      aria-haspopup="dialog"
      size="sm"
      variant="outline"
      vx-button
      [attr.aria-controls]="expanded() ? popupId : null"
      [attr.aria-expanded]="expanded()"
      (click)="expanded() ? close() : open()"
    >
      <vx-icon size="s">view_column</vx-icon>
      {{ 'table.columns' | transloco }}
    </button>
    <ng-template
      [cdkConnectedOverlay]="{
        origin: host,
        positions: positions,
        viewportMargin: 8,
      }"
      [cdkConnectedOverlayDisableClose]="true"
      [cdkConnectedOverlayOpen]="expanded()"
      (detach)="close()"
      (overlayOutsideClick)="close()"
    >
      <div
        cdkTrapFocus
        cdkTrapFocusAutoCapture
        class="bg-popover text-popover-foreground flex max-h-96 w-64 flex-col gap-1 overflow-y-auto rounded-md border p-1 text-sm shadow-md"
        data-test="columns"
        role="dialog"
        [attr.aria-label]="'table.columns' | transloco"
        [id]="popupId"
        (keydown.escape)="$event.stopPropagation(); close(true)"
      >
        <ul
          cdkDropList
          cdkDropListLockAxis="y"
          class="flex flex-col"
          (cdkDropListDropped)="onDrop($event)"
        >
          @for (choice of store().columnChoices(); track choice.column.id) {
            <li
              cdkDrag
              cdkDragLockAxis="y"
              class="bg-popover flex items-center gap-1 rounded-sm"
            >
              <button
                cdkDragHandle
                class="text-muted-foreground cursor-grab"
                size="icon-s"
                type="button"
                variant="none"
                vx-button
                [attr.aria-label]="
                  'table.moveColumn'
                    | transloco: { column: choice.column.header | transloco }
                "
                [attr.data-column-handle]="choice.column.id"
                (keydown)="onMoveKey($event, $index)"
              >
                <vx-icon size="s">drag_indicator</vx-icon>
              </button>
              <div
                class="hover:bg-accent flex grow items-center gap-2 rounded-sm px-2 py-1.5"
              >
                <vx-checkbox
                  [checked]="choice.visible"
                  [id]="popupId + '-' + choice.column.id"
                  (checkedChange)="store().toggleColumn(choice.column.id)"
                />
                <label
                  class="grow cursor-pointer"
                  [for]="popupId + '-' + choice.column.id"
                >
                  {{ choice.column.header | transloco }}
                </label>
              </div>
            </li>
          }
        </ul>
        @if (store().customized()) {
          <button
            class="self-start"
            size="sm"
            variant="link"
            vx-button
            (click)="onReset()"
          >
            {{ 'table.resetColumns' | transloco }}
          </button>
        }
      </div>
    </ng-template>
  `,
  host: { class: 'inline-flex' },
})
export class TableColumns<T> {
  private readonly injector = inject(Injector);
  private readonly trigger = viewChild.required('trigger', {
    read: ElementRef<HTMLButtonElement>,
  });
  protected readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly store = input.required<TableStore<T>>();

  protected readonly popupId = `vx-table-columns-${nextId++}`;
  protected readonly positions = POSITIONS;
  protected readonly expanded = signal(false);

  protected open() {
    this.expanded.set(true);
  }

  protected close(refocus = false) {
    if (!this.expanded()) {
      return;
    }
    this.expanded.set(false);
    if (refocus) {
      this.trigger().nativeElement.focus();
    }
  }

  protected onDrop(event: CdkDragDrop<unknown>) {
    this.store().moveColumn(event.previousIndex, event.currentIndex);
  }

  /** Moves the column of the focused handle with the up and down keys. */
  protected onMoveKey(event: KeyboardEvent, index: number) {
    const target =
      event.key === 'ArrowUp'
        ? index - 1
        : event.key === 'ArrowDown'
          ? index + 1
          : null;
    const choices = this.store().columnChoices();
    if (target === null || target < 0 || target >= choices.length) {
      return;
    }
    event.preventDefault();
    const id = choices[index].column.id;
    this.store().moveColumn(index, target);
    // the moved handle is rendered again and loses the focus
    this.focusHandle(`[data-column-handle="${id}"]`);
  }

  protected onReset() {
    this.store().resetColumns();
    // the button is removed and loses the focus, and Escape needs it in here
    this.focusHandle('[data-column-handle]');
  }

  /** Focuses the first matching handle once the popup is rendered again. */
  private focusHandle(selector: string) {
    afterNextRender(
      () =>
        document
          .getElementById(this.popupId)
          ?.querySelector<HTMLElement>(selector)
          ?.focus(),
      { injector: this.injector }
    );
  }
}
