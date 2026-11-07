import { PropertyType } from './property-type';

interface BasePropertyDefinition {
  /** Created from the name by the backend; never changes. */
  key: string;
  name: string;
  description?: string;
  type: PropertyType;
  required?: boolean;
  placeholder?: string;
  /** 0-based position within the definitions of the owner. */
  position?: number;
}

export interface TextPropertyDefinition extends BasePropertyDefinition {
  type: 'TEXT';
  maxLength?: number;
  defaultValue?: string;
}

export interface TextareaPropertyDefinition extends BasePropertyDefinition {
  type: 'TEXTAREA';
  rows?: number;
  defaultValue?: string;
}

export interface NumberPropertyDefinition extends BasePropertyDefinition {
  type: 'NUMBER';
  min?: number;
  max?: number;
  step?: number;
  /** Shown after the value, e.g. `inch`. */
  unit?: string;
  defaultValue?: number;
}

export interface RangePropertyDefinition extends BasePropertyDefinition {
  type: 'RANGE';
  min?: number;
  max?: number;
  step?: number;
  /** Shown after the value, e.g. `%`. */
  unit?: string;
  defaultValue?: number;
}

export interface ColorPropertyDefinition extends BasePropertyDefinition {
  type: 'COLOR';
  /** Hex color string (e.g. `#3b82f6`). */
  defaultValue?: string;
}

export interface DatePropertyDefinition extends BasePropertyDefinition {
  type: 'DATE';
  /** ISO date string (yyyy-MM-dd). */
  defaultValue?: string;
}

export interface CheckboxPropertyDefinition extends BasePropertyDefinition {
  type: 'CHECKBOX';
  defaultValue?: boolean;
}

export interface UrlPropertyDefinition extends BasePropertyDefinition {
  type: 'URL';
  defaultValue?: string;
}

export interface SelectOption {
  /** Created from the label by the backend; never changes. */
  value: string;
  label: string;
}

export interface SelectPropertyDefinition extends BasePropertyDefinition {
  type: 'SELECT';
  options: SelectOption[];
  defaultValue?: string;
}

export interface MultiSelectPropertyDefinition extends BasePropertyDefinition {
  type: 'MULTI_SELECT';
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
  | UrlPropertyDefinition
  | SelectPropertyDefinition
  | MultiSelectPropertyDefinition;

/** An option to save; options without a value are new. */
export interface SaveSelectOption {
  value?: string;
  label: string;
}

/**
 * A definition to create or update: the definition without key and position.
 * Type-specific fields are only sent for their types; the type of an existing
 * definition cannot be changed.
 */
export interface SavePropertyDefinition {
  name: string;
  description?: string;
  type: PropertyType;
  required: boolean;
  placeholder?: string;
  defaultValue?: PropertyDefaultValue;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  maxLength?: number;
  rows?: number;
  options?: SaveSelectOption[];
}

type PropertyDefaultValue = string | number | boolean | string[];
