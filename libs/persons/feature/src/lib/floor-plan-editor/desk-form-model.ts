import { DeskMarkerData, DeskType } from '@vuestra/persons/api';
import {
  compactPropertyValues,
  PropertyDefinition,
  PropertyValues,
} from '@vuestra/properties/api';
import { createPropertyValues } from '@vuestra/properties/shared';

/** The capacity a marker gets when it becomes a meeting room. */
export const DEFAULT_ROOM_CAPACITY = 6;

/** The properties of the organization per desk type. */
export type DefinitionsByType = Partial<
  Record<DeskType, readonly PropertyDefinition[]>
>;

export interface DeskFormModel {
  bookable: boolean;
  type: DeskType;
  /** How many people a meeting room holds; meeting rooms only. */
  capacity: number | null;
  number: string;
  description: string;
  active: boolean;
  /** A value per property of the desk type, empty ones included. */
  properties: PropertyValues;
  /** IDs of the teams the desk is restricted to; none for everyone. */
  teams: string[];
}

/**
 * The values of the desk properties: the stored ones of a desk, the default
 * values for markers that become a desk. Values of deleted properties are
 * left out and thus dropped once the desk is changed.
 */
function toPropertyValues(
  desk: DeskMarkerData | null,
  definitions: readonly PropertyDefinition[]
): PropertyValues {
  if (!desk) return createPropertyValues([...definitions]);
  const withoutDefaults = definitions.map(def => ({
    ...def,
    defaultValue: undefined,
  })) as PropertyDefinition[];
  return createPropertyValues(withoutDefaults, desk.properties ?? {});
}

/** The definitions of the properties of the desk type. */
export function definitionsOf(
  byType: DefinitionsByType,
  type: DeskType
): readonly PropertyDefinition[] {
  return byType[type] ?? [];
}

export function toDeskFormModel(
  desk: DeskMarkerData | null,
  definitions: readonly PropertyDefinition[] = []
): DeskFormModel {
  const type = desk?.type ?? 'DESK';
  return {
    bookable: !!desk,
    type,
    capacity:
      type === 'MEETING_ROOM'
        ? (desk?.capacity ?? DEFAULT_ROOM_CAPACITY)
        : null,
    number: desk?.number ?? '',
    description: desk?.description ?? '',
    active: desk?.active !== false,
    properties: toPropertyValues(desk, definitions),
    teams: [...(desk?.teams ?? [])],
  };
}

/**
 * The desk to store in `FloorMarker.data.desk`, or null if the marker is no
 * bookable desk. Empty property values and an empty team list are left out.
 */
export function toDeskMarkerData(model: DeskFormModel): DeskMarkerData | null {
  if (!model.bookable) return null;
  const properties = compactPropertyValues(model.properties);
  return {
    number: model.number,
    ...(model.type !== 'DESK' ? { type: model.type } : {}),
    ...(model.type === 'MEETING_ROOM' && model.capacity !== null
      ? { capacity: model.capacity }
      : {}),
    ...(model.description.trim() ? { description: model.description } : {}),
    ...(model.active ? {} : { active: false }),
    ...(Object.keys(properties).length ? { properties } : {}),
    ...(model.teams.length ? { teams: model.teams } : {}),
  };
}

/**
 * The model with another desk type: properties start with the default values
 * of the new type, meeting rooms with a default capacity.
 */
export function withType(
  model: DeskFormModel,
  type: DeskType,
  definitions: readonly PropertyDefinition[]
): DeskFormModel {
  if (model.type === type) return model;
  return {
    ...model,
    type,
    capacity: type === 'MEETING_ROOM' ? DEFAULT_ROOM_CAPACITY : null,
    properties: createPropertyValues([...definitions]),
  };
}

/** Whether the desk equals the stored one, once both are in the form's shape. */
export function sameDesk(
  desk: DeskMarkerData | null,
  stored: DeskMarkerData | null,
  definitions: readonly PropertyDefinition[]
): boolean {
  return (
    JSON.stringify(desk) ===
    JSON.stringify(toDeskMarkerData(toDeskFormModel(stored, definitions)))
  );
}
