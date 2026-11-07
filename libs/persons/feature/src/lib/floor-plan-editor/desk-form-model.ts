import { DeskMarkerData } from '@vuestra/persons/api';
import {
  compactPropertyValues,
  PropertyDefinition,
  PropertyValues,
} from '@vuestra/properties/api';
import { createPropertyValues } from '@vuestra/properties/shared';

export interface DeskFormModel {
  bookable: boolean;
  number: string;
  description: string;
  active: boolean;
  /** A value per desk property, empty ones included. */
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

export function toDeskFormModel(
  desk: DeskMarkerData | null,
  definitions: readonly PropertyDefinition[] = []
): DeskFormModel {
  return {
    bookable: !!desk,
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
    ...(model.description.trim() ? { description: model.description } : {}),
    ...(model.active ? {} : { active: false }),
    ...(Object.keys(properties).length ? { properties } : {}),
    ...(model.teams.length ? { teams: model.teams } : {}),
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
