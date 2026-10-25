import {
  Component,
  contentChild,
  effect,
  ElementRef,
  inject,
  input,
  model,
  output,
  untracked,
  viewChild,
} from '@angular/core';
import { VpFloorEditorCanvas } from './canvas/floor-editor-canvas';
import { FloorMarker, FloorPlan } from './model/floor-plan.types';
import { emptyPlan, plansEqual } from './model/floor-plan.utils';
import {
  FloorEditorStore,
  FloorMarkerDefaults,
} from './state/floor-editor-store';
import {
  FloorImageResolver,
  FloorImageUpload,
  FloorImageUrls,
} from './state/floor-image-urls';
import { syncFloorImages } from './state/sync-floor-images';
import { VpFloorEditorContextBar } from './ui/floor-editor-context-bar';
import { VpFloorEditorSidePanel } from './ui/floor-editor-side-panel';
import {
  ADD_KEYS,
  VpFloorEditorToolbar,
  TOOL_KEYS,
} from './ui/floor-editor-toolbar';
import { VpFloorMarkerProperties } from './ui/floor-marker-properties';

/**
 * Elements that take keyboard input themselves. Includes `vx-select`'s
 * trigger (`role="combobox"`) and its inline popup list (`role="listbox"`),
 * whose Backspace/arrow keys must not reach the Delete/nudge shortcuts.
 */
const TEXT_ENTRY =
  'input, textarea, select, [contenteditable], [role="combobox"], [role="listbox"]';

/**
 * Interactive floor-plan editor. See ARCHITECTURE.md in this folder.
 *
 * ```html
 * <vp-floor-editor [(plan)]="plan" />
 * ```
 *
 * The plan is plain JSON data — the editor owns no persistence. Features
 * edit their own marker properties (`FloorMarker.data`) in a projected
 * `ng-template[vpFloorMarkerProperties]`, see {@link VpFloorMarkerProperties}.
 * Keyboard:
 * Ctrl+Z/Ctrl+Shift+Z/Ctrl+Y undo/redo, Ctrl+C/V/D copy/paste/duplicate,
 * Delete removes the selection, arrows nudge (Shift = full grid cell),
 * Escape cancels the active gesture, then the selection, then returns to the
 * select tool. 1–5 pick the tools in toolbar order, M/T add a marker/text.
 * Space-drag, middle-drag or the pan tool move the view; wheel pans,
 * Ctrl+wheel zooms.
 */
@Component({
  selector: 'vp-floor-editor',
  imports: [
    VpFloorEditorCanvas,
    VpFloorEditorContextBar,
    VpFloorEditorSidePanel,
    VpFloorEditorToolbar,
  ],
  template: `
    <vp-floor-editor-toolbar [shortcuts]="shortcuts()" />
    <vp-floor-editor-context-bar />
    <div class="workspace">
      <vp-floor-editor-canvas (markerActivate)="markerActivate.emit($event)" />
      <vp-floor-editor-side-panel
        [imageUpload]="imageUpload() ?? null"
        [markerProperties]="markerProperties()?.template ?? null"
      />
    </div>
  `,
  providers: [FloorEditorStore, FloorImageUrls],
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
    vp-floor-editor-canvas {
      min-height: 24rem;
    }
    @media (max-width: 56rem) {
      .workspace {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  `,
})
export class VpFloorEditor {
  protected readonly store = inject(FloorEditorStore);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly canvas = viewChild.required(VpFloorEditorCanvas);

  /** The plan being edited. Two-way bindable; emits on every edit. */
  readonly plan = model<FloorPlan>(emptyPlan());

  /** Fires when a marker is double-clicked, e.g. to open the entity behind its `data`. */
  readonly markerActivate = output<FloorMarker>();

  /**
   * Properties of markers created with the marker tool, e.g.
   * `{ icon: 'chair' }`. Markers keep them as their own values.
   */
  readonly markerDefaults = input<FloorMarkerDefaults>({});

  /**
   * Stores a background image and returns the reference for `Floor.image`.
   * If set, the side panel offers an upload next to the image URL.
   */
  readonly imageUpload = input<FloorImageUpload>();

  /**
   * Turns image references (e.g. `attachment:<id>`) into URLs to draw, e.g.
   * object URLs of authenticated downloads; they are revoked on destroy.
   * Without it, `Floor.image` is used as URL.
   */
  readonly imageResolver = input<FloorImageResolver>();

  /**
   * Single keys for the toolbar: 1–5 pick the tools, M/T add a marker/text,
   * Escape returns to the select tool. Ignored while typing in a field.
   */
  readonly shortcuts = input(true);

  /** Projected `ng-template[vpFloorMarkerProperties]` for the selected marker. */
  protected readonly markerProperties = contentChild(VpFloorMarkerProperties);

  /**
   * The plan object last exchanged between model and store. Comparing against
   * it by reference keeps drag ticks free of deep comparisons and stops the
   * normalized copy of an incoming plan from echoing back as a `planChange`.
   */
  private synced: FloorPlan | null = null;

  constructor() {
    effect(() => this.store.markerDefaults.set(this.markerDefaults()));
    syncFloorImages(this.store, inject(FloorImageUrls), this.imageResolver);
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
   * rendered inline in the editor (e.g. `vx-select`'s option list) before
   * their click lands.
   */
  protected onHostPointerDown(ev: PointerEvent): void {
    const target = ev.target as HTMLElement;
    if (!target.closest('vp-floor-editor-canvas')) return;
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
      } else if (this.shortcuts() && this.store.tool() !== 'select') {
        this.store.setTool('select');
        ev.preventDefault();
      }
      return;
    }
    if (typing) return;
    if (this.onToolKey(ev)) {
      ev.preventDefault();
      return;
    }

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

  /**
   * Single-key toolbar shortcuts; returns whether the key was handled.
   * Auto-repeat is ignored so holding M does not stack markers.
   */
  private onToolKey(ev: KeyboardEvent): boolean {
    if (
      !this.shortcuts() ||
      ev.repeat ||
      ev.ctrlKey ||
      ev.metaKey ||
      ev.altKey
    ) {
      return false;
    }
    const key = ev.key.toLowerCase();
    const tool = TOOL_KEYS[key];
    if (tool) {
      this.store.setTool(tool);
    } else if (key === ADD_KEYS.marker) {
      this.store.addMarker();
    } else if (key === ADD_KEYS.text) {
      this.store.addText();
    } else {
      return false;
    }
    return true;
  }
}
