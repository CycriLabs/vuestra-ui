import {
  booleanAttribute,
  Component,
  computed,
  effect,
  input,
  untracked,
} from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { FormFieldImports } from '@vuestra/components/form-field';
import { Input } from '@vuestra/components/input';
import { Select } from '@vuestra/components/select';
import { Switch } from '@vuestra/components/switch';
import { Textarea } from '@vuestra/components/textarea';
import {
  translateObjectSignal,
  translateSignal,
  TranslocoDirective,
} from '@vuestra/core/i18n';
import {
  PROPERTY_TYPES,
  PropertyDefinition,
  PropertyDefinitionModel,
  PropertyType,
  PropertyValueType,
} from '@vuestra/properties/api';
import { PropertyFormField } from './property-form-field';
import { PropertyOptionsEditor } from './property-options-editor';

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

/** The empty default value of a type. */
function emptyDefault(type: PropertyType): PropertyValueType {
  if (type === 'CHECKBOX') return false;
  if (type === 'MULTI_SELECT') return [];
  return null;
}

/**
 * The fields of a property definition: name, description, type, whether it is
 * required, a placeholder and default value, and the settings of its type
 * (range and unit of numbers, maximum length of texts, rows of long texts,
 * options of selections). Bound to the field tree of a host form built with
 * `propertyDefinitionSchema()`, which also fixes the type of existing
 * definitions. Changing the type resets the default value.
 */
@Component({
  selector: 'property-definition-form',
  imports: [
    FormField,
    FormFieldImports,
    Input,
    PropertyFormField,
    PropertyOptionsEditor,
    Select,
    Switch,
    Textarea,
    TranslocoDirective,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'properties.definitionForm'">
      @let f = field();
      @let type = f.type().value();
      <vx-form-field>
        <label vxLabel [attr.for]="id('name')">{{ t('name') }}</label>
        <input
          type="text"
          vxInput
          [formField]="f.name"
          [id]="id('name')"
          [placeholder]="t('namePlaceholder')"
        />
      </vx-form-field>

      <vx-form-field>
        <label vxLabel [attr.for]="id('type')">{{ t('type') }}</label>
        <vx-select
          bindLabel="label"
          bindValue="value"
          [clearable]="false"
          [formField]="f.type"
          [id]="id('type')"
          [items]="typeItems()"
          [searchable]="false"
        />
        <vx-hint>{{ t('typeHint') }}</vx-hint>
      </vx-form-field>

      <vx-form-field>
        <label vxLabel [attr.for]="id('description')">
          {{ t('description') }}
        </label>
        <textarea
          rows="2"
          vxTextarea
          [formField]="f.description"
          [id]="id('description')"
        ></textarea>
      </vx-form-field>

      @if (requirable()) {
        <div class="flex items-center justify-between gap-2">
          <label class="text-sm font-medium" [attr.for]="id('required')">
            {{ t('required') }}
          </label>
          <vx-switch [formField]="f.required" [id]="id('required')" />
        </div>
      }

      @if (isNumeric()) {
        <div class="grid grid-cols-2 gap-3">
          <vx-form-field>
            <label vxLabel [attr.for]="id('min')">{{ t('min') }}</label>
            <input type="number" vxInput [formField]="f.min" [id]="id('min')" />
          </vx-form-field>
          <vx-form-field>
            <label vxLabel [attr.for]="id('max')">{{ t('max') }}</label>
            <input type="number" vxInput [formField]="f.max" [id]="id('max')" />
          </vx-form-field>
          <vx-form-field>
            <label vxLabel [attr.for]="id('step')">{{ t('step') }}</label>
            <input
              type="number"
              vxInput
              [formField]="f.step"
              [id]="id('step')"
            />
          </vx-form-field>
          <vx-form-field>
            <label vxLabel [attr.for]="id('unit')">{{ t('unit') }}</label>
            <input
              type="text"
              vxInput
              [formField]="f.unit"
              [id]="id('unit')"
              [placeholder]="t('unitPlaceholder')"
            />
          </vx-form-field>
        </div>
      }

      @if (type === 'TEXT') {
        <vx-form-field>
          <label vxLabel [attr.for]="id('max-length')">
            {{ t('maxLength') }}
          </label>
          <input
            type="number"
            vxInput
            [formField]="f.maxLength"
            [id]="id('max-length')"
          />
        </vx-form-field>
      }

      @if (type === 'TEXTAREA') {
        <vx-form-field>
          <label vxLabel [attr.for]="id('rows')">{{ t('rows') }}</label>
          <input type="number" vxInput [formField]="f.rows" [id]="id('rows')" />
        </vx-form-field>
      }

      @if (hasOptions()) {
        <property-options-editor
          [field]="f.options"
          [idPrefix]="id('option')"
        />
      }

      @if (hasPlaceholder()) {
        <vx-form-field>
          <label vxLabel [attr.for]="id('placeholder')">
            {{ t('placeholder') }}
          </label>
          <input
            type="text"
            vxInput
            [formField]="f.placeholder"
            [id]="id('placeholder')"
          />
        </vx-form-field>
      }

      <div class="flex flex-col gap-1">
        <property-form-field
          [definition]="defaultDefinition()"
          [field]="f.defaultValue"
          [idPrefix]="id('default')"
        />
        <span class="text-muted-foreground text-xs">
          {{ hasOptions() ? t('defaultOptionHint') : t('defaultHint') }}
        </span>
      </div>
    </ng-container>
  `,
  host: { class: 'flex flex-col gap-4' },
})
export class PropertyDefinitionForm {
  readonly field = input.required<FieldTree<PropertyDefinitionModel>>();
  /** The types to offer, e.g. the types an entity supports. */
  readonly types = input<readonly PropertyType[]>(PROPERTY_TYPES);
  /** Whether values can be required; hides the switch if the entity does not enforce it. */
  readonly requirable = input(true, { transform: booleanAttribute });
  /** Prefix of the controls' IDs, to keep IDs unique across forms. */
  readonly idPrefix = input('property-definition');

  private readonly typeLabels = translateObjectSignal('properties.types');
  private readonly defaultLabel = translateSignal(
    'properties.definitionForm.defaultValue'
  );

  private readonly model = computed(() => this.field()().value());
  private readonly type = computed(() => this.model().type);

  protected readonly typeItems = computed(() => {
    const labels = (this.typeLabels() ?? {}) as Record<string, string>;
    return this.types().map(type => ({
      value: type,
      label: labels[type] ?? type,
    }));
  });

  protected readonly isNumeric = computed(() =>
    NUMERIC_TYPES.includes(this.type())
  );
  protected readonly hasOptions = computed(() =>
    OPTION_TYPES.includes(this.type())
  );
  protected readonly hasPlaceholder = computed(() =>
    PLACEHOLDER_TYPES.includes(this.type())
  );

  /**
   * The definition as it is being edited, to enter its default value; only
   * saved options can be the default, new ones have no value yet.
   */
  protected readonly defaultDefinition = computed(() => {
    const model = this.model();
    return {
      key: 'value',
      name: this.defaultLabel(),
      type: model.type,
      placeholder: model.placeholder || undefined,
      min: model.min ?? undefined,
      max: model.max ?? undefined,
      step: model.step ?? undefined,
      unit: model.unit || undefined,
      rows: model.rows ?? undefined,
      options: model.options
        .filter(option => !!option.value)
        .map(option => ({
          value: option.value as string,
          label: option.label,
        })),
    } as PropertyDefinition;
  });

  constructor() {
    let previousType: PropertyType | null = null;
    effect(() => {
      const type = this.type();
      if (previousType !== null && previousType !== type) {
        untracked(() =>
          this.field().defaultValue().value.set(emptyDefault(type))
        );
      }
      previousType = type;
    });
  }

  protected id(name: string): string {
    return `${this.idPrefix()}-${name}`;
  }
}
