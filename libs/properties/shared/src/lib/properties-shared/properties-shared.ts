import {
  CheckboxPropertyDefinition,
  DatePropertyDefinition,
  MultiSelectPropertyDefinition,
  NumberPropertyDefinition,
  PropertyDefinition,
  SelectPropertyDefinition,
  TextareaPropertyDefinition,
  TextPropertyDefinition,
} from '@eam-js/properties/api';
import { PropertyValue } from '@eam-js/properties/api';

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
