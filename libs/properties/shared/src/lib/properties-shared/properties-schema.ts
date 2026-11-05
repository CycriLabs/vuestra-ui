import {
  max,
  maxLength,
  min,
  required,
  SchemaFn,
  SchemaPath,
} from '@angular/forms/signals';
import {
  PropertyDefinition,
  PropertyValue,
  PropertyValues,
  PropertyValueType,
} from '@vuestra/properties/api';
import { isNumericProperty, isTextProperty } from './properties-shared';

/** A path to a single property field, irrespective of its concrete value type. */
type PropertyPath = SchemaPath<PropertyValueType>;

/**
 * Builds an Angular signal-forms schema from a list of property definitions.
 *
 * The returned {@link SchemaFn} can be applied to the sub-field of a host form
 * that holds the dynamic property values:
 *
 * ```ts
 * const model = signal({ properties: createPropertyValues(definitions) });
 * const form = form(model, path => {
 *   apply(path.properties, propertiesSchema(definitions));
 * });
 * ```
 *
 * Validators are derived from each definition: `required`, numeric `min`/`max`
 * and text `maxLength` are wired automatically.
 */
export function propertiesSchema(
  definitions: PropertyDefinition[]
): SchemaFn<PropertyValues> {
  return path => {
    for (const def of definitions) {
      const field = path[def.key] as PropertyPath;

      if (def.required) {
        required(field, { message: `${def.name} is required` });
      }

      if (isNumericProperty(def)) {
        const numberField = field as SchemaPath<number | null>;
        if (def.min !== undefined) {
          min(numberField, def.min, { message: `Minimum value is ${def.min}` });
        }
        if (def.max !== undefined) {
          max(numberField, def.max, { message: `Maximum value is ${def.max}` });
        }
      }

      if (isTextProperty(def) && def.maxLength !== undefined) {
        maxLength(field as SchemaPath<string>, def.maxLength, {
          message: `Maximum length is ${def.maxLength} characters`,
        });
      }
    }
  };
}

/**
 * The default value for a property: its declared `defaultValue` if present,
 * otherwise a type-appropriate empty value.
 */
export function defaultPropertyValue(
  def: PropertyDefinition
): PropertyValueType {
  if (def.defaultValue !== undefined) {
    return def.defaultValue;
  }

  switch (def.type) {
    case 'checkbox':
      return false;
    case 'multi-select':
      return [];
    case 'range':
      // A range input always resolves to a concrete value; fall back to its
      // lower bound so the thumb has a defined starting position.
      return def.min ?? 0;
    default:
      return null;
  }
}

/**
 * Builds the initial {@link PropertyValues} model for the given definitions.
 *
 * Precedence per field: a key present in `initial` (a record or `PropertyValue[]`)
 * wins, otherwise the definition's own `defaultValue`, otherwise a
 * type-appropriate empty value ({@link defaultPropertyValue}). In the common case
 * the definitions carry their defaults and no `initial` is needed.
 */
export function createPropertyValues(
  definitions: PropertyDefinition[],
  initial?: Partial<PropertyValues> | PropertyValue[] | null
): PropertyValues {
  const seed = Array.isArray(initial)
    ? toPropertyValues(initial)
    : (initial ?? {});
  const values: PropertyValues = {};

  for (const def of definitions) {
    const provided = seed[def.key];
    values[def.key] =
      provided === undefined ? defaultPropertyValue(def) : provided;
  }

  return values;
}

/** Converts a `PropertyValue[]` (e.g. from the API) into the keyed model. */
export function toPropertyValues(list: PropertyValue[]): PropertyValues {
  return Object.fromEntries(list.map(({ key, value }) => [key, value]));
}

/** Converts the keyed model back into a `PropertyValue[]` for display or persistence. */
export function toPropertyValueList(values: PropertyValues): PropertyValue[] {
  return (Object.entries(values) as [string, PropertyValueType][]).map(
    ([key, value]) => ({ key, value })
  );
}
