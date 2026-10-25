/**
 * Floor plan data model. Everything is plain, JSON-serializable data in a
 * virtual coordinate space (`FloorPlan.width` × `FloorPlan.height`) — the SVG
 * viewBox maps it to the screen, so drawings are resolution-independent.
 *
 * Ported from easy-floorplan (https://github.com/nicosandller/easy-floorplan,
 * MIT license), stripped of its Home Assistant specifics.
 */

/** A straight wall segment in virtual coordinate space. */
export interface Wall {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export type OpeningType = 'door' | 'window';
export type OpeningMotion = 'swing' | 'slide';

/**
 * Sliding openings only: how the panels are arranged.
 * - `single` — one panel slides aside into the wall.
 * - `bypass` — two panels on parallel tracks; one slides behind the other.
 * - `biparting` — two panels meet in the middle and part outward.
 */
export type SliderStyle = 'single' | 'bypass' | 'biparting';

/**
 * A door or window. Positioned by its center point and rotation so it can be
 * dropped onto (and aligned with) a wall, but stored independently of it.
 */
export interface Opening {
  id: string;
  type: OpeningType;
  /** `swing` (default) is hinged; `slide` travels along the wall. */
  motion?: OpeningMotion;
  x: number;
  y: number;
  /** Length along the wall, in virtual units. */
  length: number;
  /** Rotation in degrees, 0 = horizontal. */
  angle: number;
  /**
   * Mirror the symbol left↔right in the opening's local frame: moves a swing
   * door's hinge to the other jamb / reverses a slider's direction.
   */
  flipH?: boolean;
  /** Mirror across the wall line, so the door opens into the other room. */
  flipV?: boolean;
  /** Panel arrangement for `motion: 'slide'`; ignored for swing. */
  sliderStyle?: SliderStyle;
}

/** A free text label placed on the plan. */
export interface FloorText {
  id: string;
  x: number;
  y: number;
  text: string;
  /** Font size in pixels. Default 16. */
  size?: number;
  /** Text color (CSS color / hex). Falls back to the theme text color. */
  color?: string;
  /** Rotation in degrees. Default 0. */
  angle?: number;
}

export type FurnitureType =
  | 'table'
  | 'roundTable'
  | 'desk'
  | 'chair'
  | 'sofa'
  | 'bed'
  | 'wardrobe'
  | 'rug'
  | 'plant'
  | 'fridge'
  | 'stove'
  | 'sink'
  | 'toilet'
  | 'stairs'
  | 'tv'
  | 'washer'
  | 'dryer'
  | 'dishwasher'
  | 'waterHeater'
  | 'airHandler'
  | 'bathtub'
  | 'vanity'
  | 'sectional';

/**
 * Which end of an L-shaped sectional the chaise sits on, facing the sofa from
 * the front. Only meaningful for `type: 'sectional'`; defaults to `'right'`.
 */
export type SectionalHand = 'left' | 'right';

/** A gray furniture/fixture line-art diagram placed on the plan. */
export interface Furniture {
  id: string;
  type: FurnitureType;
  /** L-shaped sectional only: which side the chaise extends on. */
  hand?: SectionalHand;
  x: number;
  y: number;
  /** Width / height in virtual units. */
  w: number;
  h: number;
  /** Rotation in degrees. Default 0. */
  angle?: number;
  /** Stroke/fill color. Defaults to gray so it reads differently from walls. */
  color?: string;
}

/**
 * A generic marker placed on the plan: an icon badge with an optional label.
 * The editor knows nothing about its meaning — consuming features attach
 * domain data (an asset, a sensor, a room reference, …) via `data` and react
 * to the `markerActivate` output of the editor / viewer.
 */
export interface FloorMarker {
  id: string;
  x: number;
  y: number;
  /** Material Symbols icon name. Default `place`. */
  icon?: string;
  /** Label shown under the badge. */
  label?: string;
  /** Badge diameter in pixels. Default 34. */
  size?: number;
  /** Badge color (CSS / hex). Falls back to the primary color. */
  color?: string;
  /** Rotation in degrees. Default 0. */
  angle?: number;
  /** Opaque payload owned by the consuming feature. */
  data?: unknown;
  /**
   * Viewer only: rendered dimmed and cannot be focused or selected (no
   * `markerSelect`), e.g. a desk under maintenance. Panning still works.
   */
  disabled?: boolean;
  /** Tooltip and accessible name; falls back to the label, then the icon. */
  title?: string;
  /** Small dot or text at the badge's top right, e.g. partial occupancy. */
  badge?: FloorMarkerBadge;
}

/** Indicator at the top right of a marker badge. */
export interface FloorMarkerBadge {
  /** Background color (CSS / hex). Falls back to the marker color. */
  color?: string;
  /** Short text, e.g. `½`; a plain dot if omitted. */
  text?: string;
}

/**
 * A single floor/level. Each floor owns its own elements; canvas size, grid
 * and background color are shared plan-level settings.
 */
export interface Floor {
  id: string;
  name: string;
  /**
   * Optional background image URL drawn behind the elements — handy for
   * tracing over a real floor plan. It fills the virtual canvas, so match the
   * canvas aspect ratio to the image to avoid distortion.
   */
  image?: string;
  /** Background image opacity, 0–1. Default 1. */
  imageOpacity?: number;
  walls: Wall[];
  openings: Opening[];
  texts: FloorText[];
  furniture: Furniture[];
  markers: FloorMarker[];
}

export interface FloorPlan {
  /** Virtual canvas size; the SVG viewBox uses these. */
  width: number;
  height: number;
  /** Visible editor grid spacing in virtual units. Default 20. */
  grid?: number;
  /**
   * Placement snap step in virtual units. Tri-state:
   * - unset — snap to the visible `grid` (the default);
   * - `0` — free placement;
   * - `> 0` — snap to this custom step (absolute units).
   */
  snap?: number;
  /** Canvas background color (CSS / hex). */
  background?: string;
  floors: Floor[];
  /** Id of the floor shown first. Falls back to the first floor. */
  defaultFloor?: string;
}

export const DEFAULT_WIDTH = 1000;
export const DEFAULT_HEIGHT = 600;
export const DEFAULT_GRID = 20;
/** Default for the Custom snap mode, as a percentage of the grid. */
export const DEFAULT_CUSTOM_PERCENT = 50;

export const DEFAULT_TEXT_SIZE = 16;
export const DEFAULT_MARKER_SIZE = 34;
export const DEFAULT_MARKER_ICON = 'place';
export const DEFAULT_OPENING_LENGTH = 60;
export const FURNITURE_COLOR = '#9e9e9e';

/** Human-readable name per furniture type, for pickers and tooltips. */
export const FURNITURE_LABELS: Record<FurnitureType, string> = {
  table: 'Table',
  roundTable: 'Round table',
  desk: 'Desk',
  chair: 'Chair',
  sofa: 'Sofa',
  bed: 'Bed',
  wardrobe: 'Wardrobe',
  rug: 'Rug',
  plant: 'Plant',
  fridge: 'Fridge',
  stove: 'Stove',
  sink: 'Sink',
  toilet: 'Toilet',
  stairs: 'Stairs',
  tv: 'TV',
  washer: 'Washer',
  dryer: 'Dryer',
  dishwasher: 'Dishwasher',
  waterHeater: 'Water heater',
  airHandler: 'Air handler',
  bathtub: 'Bathtub',
  vanity: 'Vanity',
  sectional: 'Sectional sofa',
};

/** Default width/height per furniture type, in virtual units. */
export const FURNITURE_DEFAULT_SIZE: Record<
  FurnitureType,
  { w: number; h: number }
> = {
  table: { w: 120, h: 80 },
  roundTable: { w: 100, h: 100 },
  desk: { w: 120, h: 60 },
  chair: { w: 44, h: 44 },
  sofa: { w: 170, h: 72 },
  bed: { w: 150, h: 200 },
  wardrobe: { w: 120, h: 55 },
  rug: { w: 180, h: 120 },
  plant: { w: 44, h: 44 },
  fridge: { w: 60, h: 64 },
  stove: { w: 64, h: 64 },
  sink: { w: 64, h: 48 },
  toilet: { w: 48, h: 68 },
  stairs: { w: 90, h: 170 },
  tv: { w: 110, h: 18 },
  washer: { w: 60, h: 62 },
  dryer: { w: 60, h: 62 },
  dishwasher: { w: 60, h: 60 },
  waterHeater: { w: 52, h: 52 },
  airHandler: { w: 60, h: 56 },
  bathtub: { w: 150, h: 76 },
  vanity: { w: 110, h: 55 },
  sectional: { w: 230, h: 180 },
};
