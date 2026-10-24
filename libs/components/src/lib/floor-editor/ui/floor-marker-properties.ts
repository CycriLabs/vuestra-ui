import { Directive, inject, TemplateRef } from '@angular/core';
import { FloorMarker } from '../model/floor-plan.types';

/** Template context of {@link FloorMarkerProperties}. */
export interface FloorMarkerPropertiesContext {
  /** The selected marker. */
  $implicit: FloorMarker;
  /** The selected marker. */
  marker: FloorMarker;
  /**
   * Patch the marker through the editor history. `live` edits (typing,
   * sliders) collapse into one undo step per field, like the built-in fields.
   */
  update: (patch: Partial<Omit<FloorMarker, 'id'>>, live?: boolean) => void;
}

/**
 * Extra properties for the selected marker, rendered in the editor's side
 * panel below the built-in marker fields. Lets a feature edit what it keeps
 * in `FloorMarker.data` without the editor knowing about it:
 *
 * ```html
 * <vx-floor-editor [(plan)]="plan">
 *   <ng-template let-marker let-update="update" vxFloorMarkerProperties>
 *     <my-desk-form [marker]="marker" (changed)="update({ data: $event })" />
 *   </ng-template>
 * </vx-floor-editor>
 * ```
 */
@Directive({ selector: 'ng-template[vxFloorMarkerProperties]' })
export class FloorMarkerProperties {
  readonly template =
    inject<TemplateRef<FloorMarkerPropertiesContext>>(TemplateRef);

  static ngTemplateContextGuard(
    _dir: FloorMarkerProperties,
    _ctx: unknown
  ): _ctx is FloorMarkerPropertiesContext {
    return true;
  }
}
