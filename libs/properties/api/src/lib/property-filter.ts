import { PropertyDefinition } from './property-definition';
import { PropertyType } from './property-type';
import { PropertyValues, PropertyValueType } from './property-value';

/**
 * Filters by property key. The values are encoded as in the query parameters
 * `prop.<key>=<value>` of the backend:
 * - `CHECKBOX`: `true` or `false`
 * - `SELECT`: `a,b` (the value is one of them), `MULTI_SELECT`: `a,b`
 *   (contains one of them)
 * - `NUMBER`, `RANGE`, `DATE`: `min..max`, either side may be empty, or a
 *   single value (equals)
 * - `TEXT`, `TEXTAREA`, `URL`: contained text, case-insensitive
 */
export type PropertyFilters = Record<string, string>;

/** Prefix of the query parameters of property filters. */
export const PROPERTY_FILTER_PARAM_PREFIX = 'prop.';

/** The types properties can be filtered by; colors cannot. */
export const FILTERABLE_PROPERTY_TYPES: readonly PropertyType[] = [
  'TEXT',
  'TEXTAREA',
  'NUMBER',
  'RANGE',
  'DATE',
  'CHECKBOX',
  'SELECT',
  'MULTI_SELECT',
  'URL',
];

const RANGE_SEPARATOR = '..';
const OPTION_SEPARATOR = ',';

export function isFilterableProperty(definition: PropertyDefinition): boolean {
  return FILTERABLE_PROPERTY_TYPES.includes(definition.type);
}

/** A bound of a range filter; empty bounds are null. */
export interface PropertyRangeFilter {
  min: string | null;
  max: string | null;
}

/** `min..max`, or null if both bounds are empty. */
export function encodeRangeFilter(
  min: string | number | null | undefined,
  max: string | number | null | undefined
): string | null {
  const from = min === null || min === undefined ? '' : String(min).trim();
  const to = max === null || max === undefined ? '' : String(max).trim();
  return from || to ? `${from}${RANGE_SEPARATOR}${to}` : null;
}

/** The bounds of a range filter; a single value is both bounds. */
export function decodeRangeFilter(
  filter: string | null | undefined
): PropertyRangeFilter {
  if (!filter) return { min: null, max: null };
  const separator = filter.indexOf(RANGE_SEPARATOR);
  if (separator < 0) return { min: filter, max: filter };
  const min = filter.slice(0, separator).trim();
  const max = filter.slice(separator + RANGE_SEPARATOR.length).trim();
  return { min: min || null, max: max || null };
}

/** `a,b`, or null without values. */
export function encodeOptionsFilter(
  values: readonly string[] | null | undefined
): string | null {
  return values?.length ? values.join(OPTION_SEPARATOR) : null;
}

export function decodeOptionsFilter(
  filter: string | null | undefined
): string[] {
  return filter ? filter.split(OPTION_SEPARATOR).filter(Boolean) : [];
}

/** The filters as query parameters `prop.<key>`, without empty filters. */
export function toPropertyFilterParams(
  filters: PropertyFilters | null | undefined
): Record<string, string> {
  return Object.fromEntries(
    Object.entries(filters ?? {})
      .filter(([, value]) => value !== '')
      .map(([key, value]) => [`${PROPERTY_FILTER_PARAM_PREFIX}${key}`, value])
  );
}

/** The filters of the query parameters `prop.<key>`; others are ignored. */
export function fromPropertyFilterParams(
  params: Record<string, unknown>
): PropertyFilters {
  return Object.fromEntries(
    Object.entries(params)
      .filter(
        ([name, value]) =>
          name.startsWith(PROPERTY_FILTER_PARAM_PREFIX) &&
          typeof value === 'string' &&
          value !== ''
      )
      .map(([name, value]) => [
        name.slice(PROPERTY_FILTER_PARAM_PREFIX.length),
        value as string,
      ])
  );
}

function inRange(
  value: PropertyValueType | undefined,
  filter: string,
  parse: (bound: string) => number | string
): boolean {
  if (typeof value !== 'number' && typeof value !== 'string') return false;
  const { min, max } = decodeRangeFilter(filter);
  const actual = typeof value === 'number' ? value : parse(value);
  return (
    (min === null || actual >= parse(min)) &&
    (max === null || actual <= parse(max))
  );
}

/** Whether a value matches the filter of its definition. */
export function matchesPropertyFilter(
  definition: PropertyDefinition,
  value: PropertyValueType | undefined,
  filter: string
): boolean {
  switch (definition.type) {
    case 'CHECKBOX':
      return (value === true) === (filter === 'true');
    case 'SELECT':
      return (
        typeof value === 'string' && decodeOptionsFilter(filter).includes(value)
      );
    case 'MULTI_SELECT': {
      const wanted = decodeOptionsFilter(filter);
      return Array.isArray(value) && value.some(item => wanted.includes(item));
    }
    case 'NUMBER':
    case 'RANGE':
      return inRange(value, filter, Number);
    case 'DATE':
      // ISO dates compare like their text
      return inRange(value, filter, bound => bound);
    case 'TEXT':
    case 'TEXTAREA':
    case 'URL':
      return (
        typeof value === 'string' &&
        value.toLowerCase().includes(filter.trim().toLowerCase())
      );
    default:
      return true;
  }
}

/**
 * Whether the values match all filters; filters of unknown keys and empty
 * filters are ignored.
 */
export function matchesPropertyFilters(
  definitions: readonly PropertyDefinition[],
  values: PropertyValues | null | undefined,
  filters: PropertyFilters | null | undefined
): boolean {
  return definitions.every(definition => {
    const filter = filters?.[definition.key];
    return (
      !filter ||
      !isFilterableProperty(definition) ||
      matchesPropertyFilter(definition, values?.[definition.key], filter)
    );
  });
}

/** How many of the filters apply to the definitions. */
export function countPropertyFilters(
  definitions: readonly PropertyDefinition[],
  filters: PropertyFilters | null | undefined
): number {
  return definitions.filter(
    definition =>
      !!filters?.[definition.key] && isFilterableProperty(definition)
  ).length;
}
