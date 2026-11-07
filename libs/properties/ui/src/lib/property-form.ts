import { Component, input } from '@angular/core';
import { FieldTree } from '@angular/forms/signals';
import {
  PropertyDefinition,
  PropertyValues,
  PropertyValueType,
} from '@vuestra/properties/api';
import { PropertyFormField } from './property-form-field';

/**
 * Renders a set of dynamic property definitions as signal-forms controls,
 * nothing without definitions.
 *
 * `PropertyForm` is bound to the {@link FieldTree} of a host form sub-field that
 * holds the property values (a {@link PropertyValues} record). Each definition
 * is rendered as a child field, so the dynamic properties participate in the
 * host form's validation, dirty/touched and submit state like any other field.
 *
 * ```ts
 * model = signal({ name: '', properties: createPropertyValues(definitions) });
 * form = form(this.model, path => {
 *   apply(path.properties, propertiesSchema(definitions));
 * });
 * ```
 * ```html
 * <property-form [definitions]="definitions" [field]="form.properties" />
 * ```
 */
@Component({
  selector: 'property-form',
  imports: [PropertyFormField],
  template: `
    @for (def of definitions(); track def.key) {
      <property-form-field
        [definition]="def"
        [field]="fieldFor(def.key)"
        [idPrefix]="idPrefix()"
      />
    }
  `,
  host: { class: 'flex flex-col gap-4' },
})
export class PropertyForm {
  readonly definitions = input.required<PropertyDefinition[]>();
  readonly field = input.required<FieldTree<PropertyValues>>();
  /** Prefix of the controls' IDs, to keep IDs unique across forms. */
  readonly idPrefix = input('property');

  protected fieldFor(key: string): FieldTree<PropertyValueType> {
    return (
      this.field() as unknown as Record<string, FieldTree<PropertyValueType>>
    )[key];
  }
}
