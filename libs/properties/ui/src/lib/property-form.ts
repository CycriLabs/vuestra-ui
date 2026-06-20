import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
} from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';
import { PropertyDefinition, PropertyValue } from '@eam-js/properties/api';
import { PropertyFormField } from './property-form-field';

@Component({
  selector: 'eam-property-form',
  imports: [PropertyFormField],
  template: `
    @for (def of definitions(); track def.key) {
      <property-form-field
        [definition]="def"
        [value]="valueFor(def.key)"
        (valueChange)="onFieldChange($event)"
      />
    } @empty {
      <span class="text-muted-foreground text-sm">No properties defined.</span>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-4' },
})
export class PropertyForm implements FormValueControl<PropertyValue[]> {
  readonly definitions = input.required<PropertyDefinition[]>();
  readonly value = model<PropertyValue[]>([]);

  private readonly valueMap = computed(
    () => new Map(this.value().map(v => [v.key, v]))
  );

  protected valueFor(key: string): PropertyValue {
    return this.valueMap().get(key) ?? { key, value: null };
  }

  protected onFieldChange(updated: PropertyValue): void {
    const current = this.value();
    const idx = current.findIndex(v => v.key === updated.key);
    if (idx >= 0) {
      const next = [...current];
      next[idx] = updated;
      this.value.set(next);
    } else {
      this.value.set([...current, updated]);
    }
  }
}
