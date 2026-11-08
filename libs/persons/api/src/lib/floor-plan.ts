import {
  PropertyType,
  PropertyValueErrorCode,
  PropertyValues,
} from '@vuestra/properties/api';

/** Day of the week, as named by the backend. */
export type DayOfWeek =
  | 'MONDAY'
  | 'TUESDAY'
  | 'WEDNESDAY'
  | 'THURSDAY'
  | 'FRIDAY'
  | 'SATURDAY'
  | 'SUNDAY';

/** All days of the week, Monday first. */
export const DAYS_OF_WEEK: readonly DayOfWeek[] = [
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
  'SUNDAY',
];

/**
 * What a desk of a floor plan is: a desk booked per half day, a parking space booked like a desk
 * with its own upcoming-booking limit, or a meeting room booked for a time range with attendees.
 */
export type DeskType = 'DESK' | 'PARKING_SPACE' | 'MEETING_ROOM';

/** All desk types, desks first. */
export const DESK_TYPES: readonly DeskType[] = [
  'DESK',
  'PARKING_SPACE',
  'MEETING_ROOM',
];

export const DeskTypeMapping: Record<DeskType, string> = {
  ['DESK']: 'deskType.desk',
  ['PARKING_SPACE']: 'deskType.parkingSpace',
  ['MEETING_ROOM']: 'deskType.meetingRoom',
};

/** The icon of a desk type. */
export const DeskTypeIcons: Record<DeskType, string> = {
  ['DESK']: 'chair',
  ['PARKING_SPACE']: 'local_parking',
  ['MEETING_ROOM']: 'meeting_room',
};

/** The most people a meeting room holds. */
export const MAX_ROOM_CAPACITY = 999;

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
  type: DeskType;
  /** How many people a meeting room holds; null for desks and parking spaces. */
  capacity?: number | null;
  description?: string | null;
  active: boolean;
  /** Values of the organization's properties of the desk type, by key. */
  properties?: PropertyValues;
  /** Teams the desk is restricted to; empty for everyone. */
  teamIds?: string[];
}

/**
 * Floor plan of an organization. Lists leave out `layout` and `desks`. The layout is the full
 * `vp-floor-editor` `FloorPlan` JSON (`@vuestra/pro/floor-editor`); bookable desks are its
 * markers with a `data.desk` payload, see {@link DeskMarkerData}.
 */
export interface FloorPlanDto {
  id: string;
  organizationId: string;
  name: string;
  building: string;
  floors: FloorDto[];
  deskCount: number;
  parkingSpaceCount: number;
  meetingRoomCount: number;
  /** Version the next layout save is based on; a stale version answers 409. */
  version: number;
  /** Weekdays on which desks can be booked. */
  bookableWeekdays: DayOfWeek[];
  /** Share of the active desks that can be booked per half day; 100 is no cap. */
  capacityPercent: number;
  /** Opening hours (`HH:mm:ss`) within which meeting rooms can be booked. */
  opensAt: string;
  closesAt: string;
  /** Closures ending today or later. */
  closures: FloorPlanClosureDto[];
  /** Teams the floor plan is restricted to; empty for everyone. */
  teamIds?: string[];
  /** Whether employees outside the teams don't see the floor plan at all. */
  hiddenFromOthers?: boolean;
  layout?: unknown;
  desks?: DeskDto[];
  creator?: string;
  created: string;
  updated: string;
}

/** Without `bookableWeekdays` and `capacityPercent`, an update keeps the current values. */
export interface CreateFloorPlanDto {
  name: string;
  building: string;
  /** At least one day; new floor plans default to every day. */
  bookableWeekdays?: DayOfWeek[];
  /** 1 to 100; new floor plans default to 100 (no cap). */
  capacityPercent?: number;
  /** `HH:mm`, before `closesAt`; new floor plans default to 07:00 to 20:00. */
  opensAt?: string;
  closesAt?: string;
}

/** Without `teamIds` and `hiddenFromOthers`, an update keeps the current values. */
export interface UpdateFloorPlanDto extends CreateFloorPlanDto {
  teamIds?: string[];
  hiddenFromOthers?: boolean;
}

export interface SaveFloorPlanLayoutDto {
  layout: unknown;
  version: number;
}

/** Period in which desks of a floor plan cannot be booked; dates are inclusive ISO dates. */
export interface FloorPlanClosureDto {
  id: string;
  floorPlanId: string;
  from: string;
  until: string;
  /** Shown to employees, e.g. "Office move". */
  reason?: string | null;
}

export interface CreateFloorPlanClosureDto {
  from: string;
  until: string;
  reason?: string | null;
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
  | 'DESK_HAS_UPCOMING_BOOKINGS'
  | 'DESK_TEAM_INVALID'
  | 'DESK_TYPE_INVALID'
  | 'ROOM_CAPACITY_INVALID'
  | 'OPENING_HOURS_INVALID'
  | PropertyValueErrorCode;

/** Code of a rejected closure (400 `VALIDATION_ERROR`). */
export type FloorPlanClosureErrorCode = 'CLOSURE_ENDS_BEFORE_START';

/** The property types desks of all types support; the free desk search filters by them. */
export const DESK_PROPERTY_TYPES: readonly PropertyType[] = [
  'CHECKBOX',
  'NUMBER',
  'TEXT',
  'SELECT',
  'MULTI_SELECT',
];
