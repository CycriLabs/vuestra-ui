/** All property types, in the order they are offered. */
export const PROPERTY_TYPES = [
  'TEXT',
  'TEXTAREA',
  'NUMBER',
  'RANGE',
  'DATE',
  'CHECKBOX',
  'COLOR',
  'SELECT',
  'MULTI_SELECT',
  'URL',
] as const;

/** The type of a property, as named by the backend. */
export type PropertyType = (typeof PROPERTY_TYPES)[number];
