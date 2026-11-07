/** The set of value types a dynamic property can hold. */
export type PropertyValueType = string | number | boolean | string[] | null;

/** A single property value identified by its definition key. */
export interface PropertyValue {
  key: string;
  value: PropertyValueType;
}

/**
 * Keyed map of property key → value. This is the model shape consumed by
 * Angular signal forms: each property definition becomes a field on the record.
 */
export type PropertyValues = Record<string, PropertyValueType>;

/** Whether the value is empty: null, undefined, blank text or no options. */
export function isEmptyPropertyValue(
  value: PropertyValueType | undefined
): boolean {
  return (
    value === null ||
    value === undefined ||
    (typeof value === 'string' && value.trim() === '') ||
    (Array.isArray(value) && value.length === 0)
  );
}

/**
 * The values without empty ones (see {@link isEmptyPropertyValue}), as they
 * are stored: unset properties have no value.
 */
export function compactPropertyValues(
  values: PropertyValues | null | undefined
): PropertyValues {
  return Object.fromEntries(
    Object.entries(values ?? {}).filter(
      ([, value]) => !isEmptyPropertyValue(value)
    )
  );
}
