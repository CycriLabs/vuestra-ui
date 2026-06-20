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
