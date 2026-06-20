import { PropertyType } from './property-type';

interface BasePropertyDefinition {
  key: string;
  name: string;
  type: PropertyType;
  required?: boolean;
  placeholder?: string;
}

export interface TextPropertyDefinition extends BasePropertyDefinition {
  type: 'text';
  maxLength?: number;
  defaultValue?: string;
}

export interface TextareaPropertyDefinition extends BasePropertyDefinition {
  type: 'textarea';
  rows?: number;
  defaultValue?: string;
}

export interface NumberPropertyDefinition extends BasePropertyDefinition {
  type: 'number';
  min?: number;
  max?: number;
  step?: number;
  defaultValue?: number;
}

export interface RangePropertyDefinition extends BasePropertyDefinition {
  type: 'range';
  min?: number;
  max?: number;
  step?: number;
  defaultValue?: number;
}

export interface ColorPropertyDefinition extends BasePropertyDefinition {
  type: 'color';
  /** Hex color string (e.g. `#3b82f6`). */
  defaultValue?: string;
}

export interface DatePropertyDefinition extends BasePropertyDefinition {
  type: 'date';
  /** ISO date string (yyyy-MM-dd). */
  defaultValue?: string;
}

export interface CheckboxPropertyDefinition extends BasePropertyDefinition {
  type: 'checkbox';
  defaultValue?: boolean;
}

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectPropertyDefinition extends BasePropertyDefinition {
  type: 'select';
  options: SelectOption[];
  defaultValue?: string;
}

export interface MultiSelectPropertyDefinition extends BasePropertyDefinition {
  type: 'multi-select';
  options: SelectOption[];
  defaultValue?: string[];
}

export type PropertyDefinition =
  | TextPropertyDefinition
  | TextareaPropertyDefinition
  | NumberPropertyDefinition
  | RangePropertyDefinition
  | DatePropertyDefinition
  | CheckboxPropertyDefinition
  | ColorPropertyDefinition
  | SelectPropertyDefinition
  | MultiSelectPropertyDefinition;
