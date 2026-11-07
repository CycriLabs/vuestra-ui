import {
  max,
  maxLength,
  min,
  pattern,
  required,
  SchemaFn,
  SchemaPath,
  validate,
} from '@angular/forms/signals';
import {
  isEmptyPropertyValue,
  PropertyDefinition,
  PropertyValue,
  PropertyValues,
  PropertyValueType,
} from '@vuestra/properties/api';
import {
  isCheckboxProperty,
  isMultiSelectProperty,
  isNumericProperty,
  isTextProperty,
  isUrlProperty,
} from './properties-shared';

/** A path to a single property field, irrespective of its concrete value type. */
type PropertyPath = SchemaPath<PropertyValueType>;

/** Web addresses with protocol, as accepted by the backend. */
export const PROPERTY_URL_PATTERN = /^https?:\/\/\S+$/i;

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
 * Validators are derived from each definition: `required` (unless
 * `ignoreRequired`), numeric `min`/`max`, text `maxLength` and the URL format
 * are wired automatically. The errors carry no message; `vx-form-field` shows
 * the generic translated message of their kind.
 */
export function propertiesSchema(
  definitions: PropertyDefinition[],
  options: { ignoreRequired?: boolean } = {}
): SchemaFn<PropertyValues> {
  return path => {
    for (const def of definitions) {
      const field = path[def.key] as PropertyPath;

      if (def.required && !options.ignoreRequired) {
        if (isMultiSelectProperty(def)) {
          validate(field, ({ value }) =>
            isEmptyPropertyValue(value()) ? { kind: 'required' } : undefined
          );
        } else if (!isCheckboxProperty(def)) {
          required(field);
        }
      }

      if (isNumericProperty(def)) {
        const numberField = field as SchemaPath<number | null>;
        if (def.min !== undefined) {
          min(numberField, def.min);
        }
        if (def.max !== undefined) {
          max(numberField, def.max);
        }
      }

      if (isTextProperty(def) && def.maxLength !== undefined) {
        maxLength(field as SchemaPath<string>, def.maxLength);
      }

      if (isUrlProperty(def)) {
        pattern(field as SchemaPath<string>, PROPERTY_URL_PATTERN);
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
    case 'CHECKBOX':
      return false;
    case 'MULTI_SELECT':
      return [];
    case 'RANGE':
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
