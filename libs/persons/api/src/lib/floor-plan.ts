/** A floor of a floor plan layout. */
export interface FloorDto {
  id: string;
  name?: string | null;
}

/** Bookable desk of a floor plan, linked to a marker of the layout. */
export interface DeskDto {
  id: string;
  floorPlanId: string;
  markerId: string;
  floorId: string;
  number: string;
  description?: string | null;
  active: boolean;
}

/**
 * Floor plan of an organization. Lists leave out `layout` and `desks`. The layout is the full
 * `vx-floor-editor` `FloorPlan` JSON (`@eam-js/components/floor-editor`); bookable desks are its
 * markers with a `data.desk` payload, see {@link DeskMarkerData}.
 */
export interface FloorPlanDto {
  id: string;
  organizationId: string;
  name: string;
  building: string;
  floors: FloorDto[];
  deskCount: number;
  /** Version the next layout save is based on; a stale version answers 409. */
  version: number;
  layout?: unknown;
  desks?: DeskDto[];
  creator?: string;
  created: string;
  updated: string;
}

export interface CreateFloorPlanDto {
  name: string;
  building: string;
}

export type UpdateFloorPlanDto = CreateFloorPlanDto;

export interface SaveFloorPlanLayoutDto {
  layout: unknown;
  version: number;
}

/** Background image of a floor plan; the layout references it by `ref` as `Floor.image`. */
export interface FloorPlanImageDto {
  id: string;
  ref: string;
  fileName: string;
  mimeType: string;
  size: number;
}

/** Codes of rejected layouts (400 `VALIDATION_ERROR`, one detail per violation). */
export type FloorPlanLayoutErrorCode =
  | 'FLOOR_PLAN_LAYOUT_INVALID'
  | 'DESK_NUMBER_BLANK'
  | 'DESK_NUMBER_TOO_LONG'
  | 'DESK_NUMBER_DUPLICATE'
  | 'DESK_DESCRIPTION_TOO_LONG'
  | 'DESK_MARKER_DUPLICATE'
  | 'DESK_HAS_UPCOMING_BOOKINGS';
