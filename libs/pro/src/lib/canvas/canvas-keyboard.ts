import { WritableSignal } from '@angular/core';
import { CanvasDocument, CanvasItem } from './canvas-types';
import { moveSelection } from './canvas-operations';

/** What the keyboard handler needs from the canvas component. */
export interface CanvasKeyboardHost {
  draft(): CanvasDocument;
  commit(body: CanvasDocument, group?: string): void;
  selection(): ReadonlySet<string>;
  select(ids: Iterable<string>): void;
  selectedItems(): CanvasItem[];
  selectAll(): void;
  removeSelection(): void;
  duplicateSelection(): void;
  activate(item: CanvasItem): void;
  spaceHeld: WritableSignal<boolean>;
  zoomBy(factor: number): void;
  zoomTo(zoom: number): void;
  fit(): void;
}

const NUDGE: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

/**
 * Keyboard shortcuts of the infinite canvas. Ignored while typing in a text
 * card or any other form control.
 */
export class CanvasKeyboard {
  constructor(private readonly host: CanvasKeyboardHost) {}

  down(event: KeyboardEvent) {
    if (isTyping(event)) {
      return;
    }
    const mod = event.ctrlKey || event.metaKey;
    const hasSelection = this.host.selection().size > 0;

    if (event.key === ' ') {
      this.host.spaceHeld.set(true);
      event.preventDefault();
      return;
    }
    if ((event.key === 'Delete' || event.key === 'Backspace') && hasSelection) {
      this.host.removeSelection();
    } else if (mod && event.key.toLowerCase() === 'd' && hasSelection) {
      this.host.duplicateSelection();
    } else if (mod && event.key.toLowerCase() === 'a') {
      this.host.selectAll();
    } else if (NUDGE[event.key] && hasSelection && !mod) {
      const [dx, dy] = NUDGE[event.key];
      const step = event.shiftKey ? 10 : 1;
      const ids = this.host.selection();
      this.host.commit(
        moveSelection(this.host.draft(), ids, dx * step, dy * step),
        `nudge:${[...ids].join(',')}`
      );
    } else if (event.key === 'Escape' && hasSelection) {
      this.host.select([]);
    } else if (
      event.key === 'Enter' &&
      this.host.selectedItems().length === 1
    ) {
      this.host.activate(this.host.selectedItems()[0]);
    } else if (event.code === 'Digit1' && event.shiftKey && !mod) {
      this.host.fit();
    } else if ((event.key === '+' || event.key === '=') && !mod) {
      this.host.zoomBy(1.25);
    } else if (event.key === '-' && !mod) {
      this.host.zoomBy(0.8);
    } else if (event.key === '0' && !mod) {
      this.host.zoomTo(1);
    } else {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
  }

  up(event: KeyboardEvent) {
    if (event.key === ' ') {
      this.host.spaceHeld.set(false);
    }
  }
}

function isTyping(event: KeyboardEvent): boolean {
  const target = event.target as HTMLElement | null;
  return (
    !!target &&
    (target.tagName === 'TEXTAREA' ||
      target.tagName === 'INPUT' ||
      target.tagName === 'SELECT' ||
      target.isContentEditable)
  );
}
