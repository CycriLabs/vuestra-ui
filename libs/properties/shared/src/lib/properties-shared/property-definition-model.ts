import {
  applyEach,
  disabled,
  maxLength,
  min,
  required,
  SchemaFn,
  validate,
} from '@angular/forms/signals';
import {
  isEmptyPropertyValue,
  PropertyDefinition,
  PropertyDefinitionModel,
  PropertyType,
  SavePropertyDefinition,
} from '@vuestra/properties/api';

/** Maximum lengths of the backend. */
export const PROPERTY_NAME_MAX_LENGTH = 100;
export const PROPERTY_TEXT_MAX_LENGTH = 255;
export const PROPERTY_UNIT_MAX_LENGTH = 20;

const NUMERIC_TYPES: readonly PropertyType[] = ['NUMBER', 'RANGE'];
const OPTION_TYPES: readonly PropertyType[] = ['SELECT', 'MULTI_SELECT'];
const PLACEHOLDER_TYPES: readonly PropertyType[] = [
  'TEXT',
  'TEXTAREA',
  'NUMBER',
  'URL',
  'SELECT',
  'MULTI_SELECT',
];

export function hasNumericSettings(type: PropertyType): boolean {
  return NUMERIC_TYPES.includes(type);
}

export function hasOptions(type: PropertyType): boolean {
  return OPTION_TYPES.includes(type);
}

export function hasPlaceholder(type: PropertyType): boolean {
  return PLACEHOLDER_TYPES.includes(type);
}

/**
 * The definition as form model; a new definition of the given type without a
 * definition.
 */
export function toPropertyDefinitionModel(
  definition: PropertyDefinition | null | undefined,
  type: PropertyType = 'TEXT'
): PropertyDefinitionModel {
  const def = (definition ?? {}) as Partial<
    PropertyDefinition & {
      min: number;
      max: number;
      step: number;
      unit: string;
      maxLength: number;
      rows: number;
      options: { value: string; label: string }[];
    }
  >;
  return {
    name: def.name ?? '',
    description: def.description ?? '',
    type: def.type ?? type,
    required: def.required ?? false,
    placeholder: def.placeholder ?? '',
    defaultValue: def.defaultValue ?? null,
    min: def.min ?? null,
    max: def.max ?? null,
    step: def.step ?? null,
    unit: def.unit ?? '',
    maxLength: def.maxLength ?? null,
    rows: def.rows ?? null,
    options: (def.options ?? []).map(option => ({ ...option })),
  };
}

function text(value: string): string | undefined {
  return value.trim() || undefined;
}

function number(value: number | null): number | undefined {
  return value === null || Number.isNaN(value) ? undefined : value;
}

/**
 * The definition to save: trimmed texts, only the settings of its type and no
 * empty values.
 */
export function toSavePropertyDefinition(
  model: PropertyDefinitionModel
): SavePropertyDefinition {
  const { type } = model;
  const save: SavePropertyDefinition = {
    name: model.name.trim(),
    description: text(model.description),
    type,
    required: model.required,
    placeholder: hasPlaceholder(type) ? text(model.placeholder) : undefined,
    defaultValue: isEmptyPropertyValue(model.defaultValue)
      ? undefined
      : (model.defaultValue as SavePropertyDefinition['defaultValue']),
  };
  if (hasNumericSettings(type)) {
    save.min = number(model.min);
    save.max = number(model.max);
    save.step = number(model.step);
    save.unit = text(model.unit);
  }
  if (type === 'TEXT') save.maxLength = number(model.maxLength);
  if (type === 'TEXTAREA') save.rows = number(model.rows);
  if (hasOptions(type)) {
    save.options = model.options.map(option =>
      option.value
        ? { value: option.value, label: option.label.trim() }
        : { label: option.label.trim() }
    );
  }
  return Object.fromEntries(
    Object.entries(save).filter(([, value]) => value !== undefined)
  ) as unknown as SavePropertyDefinition;
}

/**
 * Validation of the definition form: a name, distinct option labels for
 * selections, min not above max. The type is disabled once `typeFixed`
 * returns true, i.e. for existing definitions.
 */
export function propertyDefinitionSchema(
  typeFixed: () => boolean = () => false
): SchemaFn<PropertyDefinitionModel> {
  return path => {
    required(path.name);
    maxLength(path.name, PROPERTY_NAME_MAX_LENGTH);
    maxLength(path.description, PROPERTY_TEXT_MAX_LENGTH);
    maxLength(path.placeholder, PROPERTY_TEXT_MAX_LENGTH);
    maxLength(path.unit, PROPERTY_UNIT_MAX_LENGTH);
    disabled(path.type, typeFixed);
    min(path.max, ({ valueOf }) => valueOf(path.min) ?? undefined);
    min(path.step, 0);
    min(path.maxLength, 1);
    min(path.rows, 1);
    validate(path.options, ({ value, valueOf }) =>
      hasOptions(valueOf(path.type)) && value().length === 0
        ? { kind: 'noOptions' }
        : undefined
    );
    applyEach(path.options, option => {
      required(option.label, {
        when: ({ valueOf }) => hasOptions(valueOf(path.type)),
      });
      maxLength(option.label, PROPERTY_NAME_MAX_LENGTH);
      validate(option.label, ({ value, valueOf }) => {
        const label = value().trim().toLowerCase();
        if (!label || !hasOptions(valueOf(path.type))) return undefined;
        const same = valueOf(path.options).filter(
          other => other.label.trim().toLowerCase() === label
        );
        return same.length > 1 ? { kind: 'duplicate' } : undefined;
      });
    });
  };
}
