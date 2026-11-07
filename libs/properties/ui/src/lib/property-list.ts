import { booleanAttribute, Component, computed, input } from '@angular/core';
import {
  isEmptyPropertyValue,
  PropertyDefinition,
  PropertyValues,
} from '@vuestra/properties/api';
import { PropertyField } from './property-field';

/**
 * The properties of an entity with their values, in the order of the
 * definitions. Values of unknown keys are ignored; without any property to
 * show, nothing is rendered.
 */
@Component({
  selector: 'property-list',
  imports: [PropertyField],
  template: `
    @for (def of shown(); track def.key) {
      <property-field [definition]="def" [value]="values()?.[def.key]" />
    }
  `,
  host: { class: 'flex flex-col gap-3' },
})
export class PropertyList {
  readonly definitions = input.required<readonly PropertyDefinition[]>();
  readonly values = input<PropertyValues | null | undefined>({});
  /** Leaves out properties without a value; unchecked checkboxes count as empty. */
  readonly hideEmpty = input(false, { transform: booleanAttribute });

  protected readonly shown = computed(() => {
    const values = this.values() ?? {};
    return this.hideEmpty()
      ? this.definitions().filter(def => {
          const value = values[def.key];
          return def.type === 'CHECKBOX'
            ? value === true
            : !isEmptyPropertyValue(value);
        })
      : this.definitions();
  });
}
