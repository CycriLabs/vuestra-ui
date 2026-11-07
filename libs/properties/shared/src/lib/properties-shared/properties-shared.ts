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
  UrlPropertyDefinition,
} from '@vuestra/properties/api';

export function isTextProperty(
  d: PropertyDefinition
): d is TextPropertyDefinition {
  return d.type === 'TEXT';
}

export function isTextareaProperty(
  d: PropertyDefinition
): d is TextareaPropertyDefinition {
  return d.type === 'TEXTAREA';
}

export function isNumberProperty(
  d: PropertyDefinition
): d is NumberPropertyDefinition {
  return d.type === 'NUMBER';
}

export function isRangeProperty(
  d: PropertyDefinition
): d is RangePropertyDefinition {
  return d.type === 'RANGE';
}

/** True for any property backed by a numeric value (`NUMBER` or `RANGE`). */
export function isNumericProperty(
  d: PropertyDefinition
): d is NumberPropertyDefinition | RangePropertyDefinition {
  return isNumberProperty(d) || isRangeProperty(d);
}

export function isColorProperty(
  d: PropertyDefinition
): d is ColorPropertyDefinition {
  return d.type === 'COLOR';
}

export function isDateProperty(
  d: PropertyDefinition
): d is DatePropertyDefinition {
  return d.type === 'DATE';
}

export function isCheckboxProperty(
  d: PropertyDefinition
): d is CheckboxPropertyDefinition {
  return d.type === 'CHECKBOX';
}

export function isUrlProperty(
  d: PropertyDefinition
): d is UrlPropertyDefinition {
  return d.type === 'URL';
}

export function isSelectProperty(
  d: PropertyDefinition
): d is SelectPropertyDefinition {
  return d.type === 'SELECT';
}

export function isMultiSelectProperty(
  d: PropertyDefinition
): d is MultiSelectPropertyDefinition {
  return d.type === 'MULTI_SELECT';
}

/** True for properties with options (`SELECT` or `MULTI_SELECT`). */
export function isOptionsProperty(
  d: PropertyDefinition
): d is SelectPropertyDefinition | MultiSelectPropertyDefinition {
  return isSelectProperty(d) || isMultiSelectProperty(d);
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
