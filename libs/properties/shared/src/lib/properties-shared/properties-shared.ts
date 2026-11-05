import {
  CheckboxPropertyDefinition,
  ColorPropertyDefinition,
  DatePropertyDefinition,
  MultiSelectPropertyDefinition,
  NumberPropertyDefinition,
  PropertyDefinition,
  PropertyValue,
  RangePropertyDefinition,
  SelectPropertyDefinition,
  TextareaPropertyDefinition,
  TextPropertyDefinition,
} from '@vuestra/properties/api';

export function isTextProperty(
  d: PropertyDefinition
): d is TextPropertyDefinition {
  return d.type === 'text';
}

export function isTextareaProperty(
  d: PropertyDefinition
): d is TextareaPropertyDefinition {
  return d.type === 'textarea';
}

export function isNumberProperty(
  d: PropertyDefinition
): d is NumberPropertyDefinition {
  return d.type === 'number';
}

export function isRangeProperty(
  d: PropertyDefinition
): d is RangePropertyDefinition {
  return d.type === 'range';
}

/** True for any property backed by a numeric value (`number` or `range`). */
export function isNumericProperty(
  d: PropertyDefinition
): d is NumberPropertyDefinition | RangePropertyDefinition {
  return isNumberProperty(d) || isRangeProperty(d);
}

export function isColorProperty(
  d: PropertyDefinition
): d is ColorPropertyDefinition {
  return d.type === 'color';
}

export function isDateProperty(
  d: PropertyDefinition
): d is DatePropertyDefinition {
  return d.type === 'date';
}

export function isCheckboxProperty(
  d: PropertyDefinition
): d is CheckboxPropertyDefinition {
  return d.type === 'checkbox';
}

export function isSelectProperty(
  d: PropertyDefinition
): d is SelectPropertyDefinition {
  return d.type === 'select';
}

export function isMultiSelectProperty(
  d: PropertyDefinition
): d is MultiSelectPropertyDefinition {
  return d.type === 'multi-select';
}

export function createEmptyPropertyValues(
  definitions: PropertyDefinition[]
): PropertyValue[] {
  return definitions.map(def => ({ key: def.key, value: null }));
}

export function getPropertyValue(
  values: PropertyValue[],
  key: string
): PropertyValue | undefined {
  return values.find(v => v.key === key);
}

export function validatePropertyValue(
  def: PropertyDefinition,
  value: PropertyValue['value']
): string[] {
  const errors: string[] = [];
  const isEmpty =
    value === null ||
    value === '' ||
    (Array.isArray(value) && value.length === 0);

  if (def.required && isEmpty) {
    errors.push(`${def.name} is required`);
  }

  if (isEmpty) return errors;

  if (
    isTextProperty(def) &&
    typeof value === 'string' &&
    def.maxLength !== undefined &&
    value.length > def.maxLength
  ) {
    errors.push(`Maximum length is ${def.maxLength} characters`);
  }

  if (isNumericProperty(def) && typeof value === 'number') {
    if (def.min !== undefined && value < def.min) {
      errors.push(`Minimum value is ${def.min}`);
    }
    if (def.max !== undefined && value > def.max) {
      errors.push(`Maximum value is ${def.max}`);
    }
  }

  return errors;
}
