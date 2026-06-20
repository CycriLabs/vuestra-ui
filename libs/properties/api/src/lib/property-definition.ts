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
}

export interface TextareaPropertyDefinition extends BasePropertyDefinition {
  type: 'textarea';
  rows?: number;
}

export interface NumberPropertyDefinition extends BasePropertyDefinition {
  type: 'number';
  min?: number;
  max?: number;
}

export interface DatePropertyDefinition extends BasePropertyDefinition {
  type: 'date';
}

export interface CheckboxPropertyDefinition extends BasePropertyDefinition {
  type: 'checkbox';
}

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectPropertyDefinition extends BasePropertyDefinition {
  type: 'select';
  options: SelectOption[];
}

export interface MultiSelectPropertyDefinition extends BasePropertyDefinition {
  type: 'multi-select';
  options: SelectOption[];
}

export type PropertyDefinition =
  | TextPropertyDefinition
  | TextareaPropertyDefinition
  | NumberPropertyDefinition
  | DatePropertyDefinition
  | CheckboxPropertyDefinition
  | SelectPropertyDefinition
  | MultiSelectPropertyDefinition;
