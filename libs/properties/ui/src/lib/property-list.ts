import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { PropertyDefinition, PropertyValue } from '@eam-js/properties/api';
import { PropertyField } from './property-field';

@Component({
  selector: 'eam-property-list',
  imports: [PropertyField],
  template: `
    @for (def of definitions(); track def.key) {
      <property-field [definition]="def" [value]="valueFor(def.key)" />
    } @empty {
      <span class="text-muted-foreground text-sm">No properties defined.</span>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-3' },
})
export class PropertyList {
  readonly definitions = input.required<PropertyDefinition[]>();
  readonly values = input<PropertyValue[]>([]);

  private readonly valueMap = computed(
    () => new Map(this.values().map(v => [v.key, v]))
  );

  protected valueFor(key: string): PropertyValue | null {
    return this.valueMap().get(key) ?? null;
  }
}
