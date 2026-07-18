import {
  Component,
  effect,
  ElementRef,
  inject,
  model,
  output,
  untracked,
  viewChild,
} from '@angular/core';
import { FloorEditorCanvas } from './canvas/floor-editor-canvas';
import { FloorMarker, FloorPlan } from './model/floor-plan.types';
import { emptyPlan, plansEqual } from './model/floor-plan.utils';
import { FloorEditorStore } from './state/floor-editor-store';
import { FloorEditorContextBar } from './ui/floor-editor-context-bar';
import { FloorEditorSidePanel } from './ui/floor-editor-side-panel';
import { FloorEditorToolbar } from './ui/floor-editor-toolbar';

/**
 * Elements that take keyboard input themselves. Includes `eamx-select`'s
 * trigger (`role="combobox"`) and its inline popup list (`role="listbox"`),
 * whose Backspace/arrow keys must not reach the Delete/nudge shortcuts.
 */
const TEXT_ENTRY =
  'input, textarea, select, [contenteditable], [role="combobox"], [role="listbox"]';

/**
 * Interactive floor-plan editor. See ARCHITECTURE.md in this folder.
 *
 * ```html
 * <eamx-floor-editor [(plan)]="plan" />
 * ```
 *
 * The plan is plain JSON data — the editor owns no persistence. Keyboard:
 * Ctrl+Z/Ctrl+Shift+Z/Ctrl+Y undo/redo, Ctrl+C/V/D copy/paste/duplicate,
 * Delete removes the selection, arrows nudge (Shift = full grid cell),
 * Escape cancels the active gesture, then the selection. Space-drag, middle-
 * drag or the pan tool move the view; wheel pans, Ctrl+wheel zooms.
 */
@Component({
  selector: 'eamx-floor-editor',
  imports: [
    FloorEditorCanvas,
    FloorEditorContextBar,
    FloorEditorSidePanel,
    FloorEditorToolbar,
  ],
  template: `
    <eamx-floor-editor-toolbar />
    <eamx-floor-editor-context-bar />
    <div class="workspace">
      <eamx-floor-editor-canvas
        (markerActivate)="markerActivate.emit($event)"
      />
      <eamx-floor-editor-side-panel />
    </div>
  `,
  providers: [FloorEditorStore],
  host: {
    tabindex: '0',
    '(keydown)': 'onKeydown($event)',
    '(keyup)': 'onKeyup($event)',
    '(focusout)': 'store.panKey.set(false)',
    '(pointerdown)': 'onHostPointerDown($event)',
  },
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      min-height: 24rem;
      outline: none;
    }
    .workspace {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 20rem;
      gap: 0.75rem;
      flex: 1;
      min-height: 0;
    }
    eamx-floor-editor-canvas {
      min-height: 24rem;
    }
    @media (max-width: 56rem) {
      .workspace {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  `,
})
export class FloorEditor {
  protected readonly store = inject(FloorEditorStore);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly canvas = viewChild.required(FloorEditorCanvas);

  /** The plan being edited. Two-way bindable; emits on every edit. */
  readonly plan = model<FloorPlan>(emptyPlan());

  /** Fires when a marker is double-clicked, e.g. to open the entity behind its `data`. */
  readonly markerActivate = output<FloorMarker>();

  /**
   * The plan object last exchanged between model and store. Comparing against
   * it by reference keeps drag ticks free of deep comparisons and stops the
   * normalized copy of an incoming plan from echoing back as a `planChange`.
   */
  private synced: FloorPlan | null = null;

  constructor() {
    // Incoming plan (initial value or external replacement) → store.
    effect(() => {
      const incoming = this.plan();
      untracked(() => {
        if (incoming === this.synced) return;
        if (!plansEqual(incoming, this.store.plan())) {
          this.store.setPlan(incoming, true);
          this.synced = this.store.plan();
        }
      });
    });
    // Store mutations → model (and thus planChange).
    effect(() => {
      const current = this.store.plan();
      untracked(() => {
        if (current === this.synced) return;
        this.synced = current;
        this.plan.set(current);
      });
    });
  }

  /**
   * Keep keyboard shortcuts working after canvas presses: element presses
   * call `preventDefault()` (no text selection while dragging), which also
   * cancels the browser's focus move. Limited to the canvas — elsewhere the
   * native focus behavior is right, and forcing focus would close popups
   * rendered inline in the editor (e.g. `eamx-select`'s option list) before
   * their click lands.
   */
  protected onHostPointerDown(ev: PointerEvent): void {
    const target = ev.target as HTMLElement;
    if (!target.closest('eamx-floor-editor-canvas')) return;
    if (target.closest(`${TEXT_ENTRY}, button`)) return;
    this.host.nativeElement.focus();
  }

  protected onKeyup(ev: KeyboardEvent): void {
    if (ev.key === ' ') this.store.panKey.set(false);
  }

  protected onKeydown(ev: KeyboardEvent): void {
    const target = ev.target as HTMLElement;
    // Space-drag pans — only while the editor itself has focus, so Space
    // still activates focused buttons and types into fields.
    if (ev.key === ' ' && target === this.host.nativeElement) {
      this.store.panKey.set(true);
      ev.preventDefault();
      return;
    }
    const typing = !!target.closest(TEXT_ENTRY);
    if (ev.key === 'Escape') {
      if (typing) return;
      const cancelled = this.canvas().cancelGesture();
      if (cancelled) {
        ev.preventDefault();
      } else if (this.store.selection().length) {
        this.store.clearSelection();
        ev.preventDefault();
      }
      return;
    }
    if (typing) return;

    const mod = ev.ctrlKey || ev.metaKey;
    const key = ev.key.toLowerCase();
    if (mod && key === 'z') {
      if (ev.shiftKey) this.store.redo();
      else this.store.undo();
    } else if (mod && key === 'y') {
      this.store.redo();
    } else if (mod && key === 'c') {
      this.store.copy();
    } else if (mod && key === 'v') {
      this.store.paste();
    } else if (mod && key === 'd') {
      this.store.duplicate();
    } else if (ev.key === 'Delete' || ev.key === 'Backspace') {
      this.store.deleteSelected();
    } else if (ev.key.startsWith('Arrow')) {
      const [dx, dy] =
        ev.key === 'ArrowLeft'
          ? [-1, 0]
          : ev.key === 'ArrowRight'
            ? [1, 0]
            : ev.key === 'ArrowUp'
              ? [0, -1]
              : [0, 1];
      this.store.nudge(dx, dy, ev.shiftKey);
    } else {
      return;
    }
    ev.preventDefault();
  }
}
