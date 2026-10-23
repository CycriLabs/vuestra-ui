/** Bookable desk stored in the layout as `FloorMarker.data.desk`. */
export interface DeskMarkerData {
  number: string;
  description?: string;
  /** Inactive desks (e.g. under maintenance) cannot be booked; default true. */
  active?: boolean;
}

/**
 * The part of a `FloorMarker` the desk helpers need. A plain `{ data?: unknown }`
 * would be a weak type, which markers without `data` would not satisfy.
 */
type MarkerWithData = object;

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
  const { number, description, active } = desk as Record<string, unknown>;
  return {
    number: typeof number === 'string' ? number : '',
    ...(typeof description === 'string' && { description }),
    ...(typeof active === 'boolean' && { active }),
  };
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
