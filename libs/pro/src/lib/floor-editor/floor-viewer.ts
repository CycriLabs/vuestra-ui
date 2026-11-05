import {
  Component,
  effect,
  inject,
  input,
  model,
  output,
  untracked,
} from '@angular/core';
import { Button } from '@vuestra/components/button';
import { VpFloorEditorCanvas } from './canvas/floor-editor-canvas';
import { FloorMarker, FloorPlan } from './model/floor-plan.types';
import { FloorEditorStore } from './state/floor-editor-store';
import { FloorImageResolver, FloorImageUrls } from './state/floor-image-urls';
import { syncFloorImages } from './state/sync-floor-images';

/**
 * Read-only floor-plan view. See ARCHITECTURE.md in this folder.
 *
 * ```html
 * <vp-floor-viewer
 *   [plan]="plan"
 *   [(selectedMarker)]="markerId"
 *   (markerSelect)="book($event.data)"
 * />
 * ```
 *
 * Shows one floor at a time with a floor switcher; the view pans (drag,
 * wheel) and zooms (Ctrl+wheel, buttons), nothing can be edited. Markers are
 * the only interactive elements: clicking one (or Enter/Space on it) selects
 * it and emits `markerSelect`; a click on the background or Escape clears
 * the selection.
 */
@Component({
  selector: 'vp-floor-viewer',
  imports: [Button, VpFloorEditorCanvas],
  template: `
    @if (store.plan().floors.length > 1) {
      <div aria-label="Floors" class="floors" role="group">
        @for (f of store.plan().floors; track f.id) {
          <button
            size="sm"
            type="button"
            vxButton
            [attr.aria-pressed]="f.id === store.activeFloorId()"
            [variant]="f.id === store.activeFloorId() ? 'default' : 'outline'"
            (click)="switchFloor(f.id)"
          >
            {{ f.name }}
          </button>
        }
      </div>
    }
    <vp-floor-editor-canvas (markerSelect)="onMarkerSelect($event)" />
  `,
  providers: [FloorEditorStore, FloorImageUrls],
  host: {
    '(keydown.escape)': 'onEscape($event)',
  },
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      min-height: 24rem;
    }
    .floors {
      display: flex;
      flex-wrap: wrap;
      gap: 0.25rem;
    }
    vp-floor-editor-canvas {
      flex: 1;
      min-height: 24rem;
    }
  `,
})
export class VpFloorViewer {
  protected readonly store = inject(FloorEditorStore);

  /** The plan to show. Never modified. */
  readonly plan = input<FloorPlan | null | undefined>();

  /**
   * Id of the selected marker, or null. Two-way bindable; setting it from
   * outside highlights that marker and switches to its floor.
   */
  readonly selectedMarker = model<string | null>(null);

  /** A marker was clicked or activated by keyboard, e.g. to book what it stands for. */
  readonly markerSelect = output<FloorMarker>();

  /**
   * Turns image references (e.g. `attachment:<id>`) into URLs to draw, see
   * `vp-floor-editor`.
   */
  readonly imageResolver = input<FloorImageResolver>();

  private loaded = false;

  constructor() {
    this.store.readonly.set(true);
    syncFloorImages(this.store, inject(FloorImageUrls), this.imageResolver);

    // Plan updates (e.g. a marker recolored once booked) keep floor, view
    // and selection; the view is only re-fitted when the plan's frame changes.
    effect(() => {
      const incoming = this.plan();
      untracked(() => {
        const before = this.store.plan();
        this.store.setPlan(incoming);
        const after = this.store.plan();
        if (
          !this.loaded ||
          before.width !== after.width ||
          before.height !== after.height
        ) {
          this.store.externalPlans.update(n => n + 1);
        }
        this.loaded = true;
      });
    });

    // The selected marker is the one source of truth for the selection.
    effect(() => {
      const id = this.selectedMarker();
      const plan = this.store.plan();
      untracked(() => {
        const floor = id
          ? plan.floors.find(f => f.markers.some(m => m.id === id))
          : undefined;
        if (!id || !floor) {
          this.store.selection.set([]);
          return;
        }
        this.store.activeFloorId.set(floor.id);
        this.store.selection.set([{ kind: 'marker', id }]);
      });
    });
  }

  protected switchFloor(id: string): void {
    if (id === this.store.activeFloorId()) return;
    // A selection on another floor would pull the view back to it.
    this.selectedMarker.set(null);
    this.store.switchFloor(id);
  }

  protected onMarkerSelect(marker: FloorMarker | null): void {
    this.selectedMarker.set(marker?.id ?? null);
    if (marker) this.markerSelect.emit(marker);
  }

  protected onEscape(ev: Event): void {
    if (this.selectedMarker() === null) return;
    this.selectedMarker.set(null);
    ev.preventDefault();
  }
}
