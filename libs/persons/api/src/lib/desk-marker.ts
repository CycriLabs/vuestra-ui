import { PropertyValues } from '@vuestra/properties/api';
import { DESK_TYPES, DeskType } from './floor-plan';

/** Bookable desk stored in the layout as `FloorMarker.data.desk`. */
export interface DeskMarkerData {
  number: string;
  /** Desk if missing. */
  type?: DeskType;
  /** How many people a meeting room holds, 1 to `MAX_ROOM_CAPACITY`; rooms only. */
  capacity?: number;
  description?: string;
  /** Inactive desks (e.g. under maintenance) cannot be booked; default true. */
  active?: boolean;
  /** Values of the organization's properties of the desk type, by key. */
  properties?: PropertyValues;
  /** IDs of the teams the desk is restricted to; none for everyone. */
  teams?: string[];
}

/**
 * The part of a `FloorMarker` the desk helpers need. A plain `{ data?: unknown }`
 * would be a weak type, which markers without `data` would not satisfy.
 */
type MarkerWithData = object;

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function dataOf(marker: MarkerWithData): Record<string, unknown> | null {
  const data = (marker as { data?: unknown }).data;
  return data && typeof data === 'object' && !Array.isArray(data)
    ? (data as Record<string, unknown>)
    : null;
}

/** The desk of a marker, or null if the marker is no bookable desk. */
export function readDeskMarker(marker: MarkerWithData): DeskMarkerData | null {
  const desk = dataOf(marker)?.['desk'];
  if (!desk || typeof desk !== 'object' || Array.isArray(desk)) return null;
  const { number, type, capacity, description, active, properties, teams } =
    desk as Record<string, unknown>;
  const teamIds = Array.isArray(teams)
    ? teams.filter((team): team is string => typeof team === 'string')
    : [];
  return {
    number: typeof number === 'string' ? number : '',
    ...(DESK_TYPES.includes(type as DeskType) &&
      type !== 'DESK' && { type: type as DeskType }),
    ...(typeof capacity === 'number' && { capacity }),
    ...(typeof description === 'string' && { description }),
    ...(typeof active === 'boolean' && { active }),
    ...(isRecord(properties) && {
      properties: properties as PropertyValues,
    }),
    ...(teamIds.length > 0 && { teams: teamIds }),
  };
}

/** The type of the desk of a marker; desk if not set. */
export function deskTypeOf(desk: DeskMarkerData): DeskType {
  return desk.type ?? 'DESK';
}

/** Whether the marker is a bookable desk. */
export function isDeskMarker(marker: MarkerWithData): boolean {
  return readDeskMarker(marker) !== null;
}

/**
 * A copy of the marker with the desk stored in `data.desk`, or removed for null. Other keys of
 * `data` are kept; markers are never mutated.
 */
export function writeDeskMarker<M extends MarkerWithData>(
  marker: M,
  desk: DeskMarkerData | null
): M {
  const data: Record<string, unknown> = { ...dataOf(marker) };
  if (desk) {
    data['desk'] = desk;
  } else {
    delete data['desk'];
  }
  const written = { ...marker, data } as M & { data?: unknown };
  if (Object.keys(data).length === 0) delete written.data;
  return written;
}
