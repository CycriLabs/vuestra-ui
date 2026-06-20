import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { DateTimeDisplayComponent } from '@eam-js/components/date-time-display';
import {
  MultiSelectPropertyDefinition,
  PropertyDefinition,
  PropertyValue,
  SelectPropertyDefinition,
} from '@eam-js/properties/api';

@Component({
  selector: 'property-field',
  imports: [DateTimeDisplayComponent],
  template: `
    <span class="text-sm font-medium">{{ definition().name }}</span>

    <span class="text-muted-foreground text-sm">
      @switch (definition().type) {
        @case ('date') {
          <eamx-date-time
            format="yyyy-MM-dd"
            [date]="asString(value()?.value ?? null)"
          />
        }
        @case ('checkbox') {
          {{ value()?.value ? 'Yes' : 'No' }}
        }
        @case ('color') {
          @if (asString(value()?.value ?? null); as color) {
            <span class="inline-flex items-center gap-1.5">
              <span
                class="border-input inline-block size-3.5 rounded-sm border"
                [style.background-color]="color"
              ></span>
              {{ color }}
            </span>
          } @else {
            —
          }
        }
        @case ('select') {
          {{ selectLabel() }}
        }
        @case ('multi-select') {
          {{ multiSelectLabels() }}
        }
        @default {
          {{ value()?.value ?? '—' }}
        }
      }
    </span>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-0.5' },
})
export class PropertyField {
  readonly definition = input.required<PropertyDefinition>();
  readonly value = input<PropertyValue | null>(null);

  protected readonly selectLabel = computed(() => {
    const def = this.definition() as SelectPropertyDefinition;
    const val = this.value()?.value as string | null;
    return def.options?.find(o => o.value === val)?.label ?? '—';
  });

  protected readonly multiSelectLabels = computed(() => {
    const def = this.definition() as MultiSelectPropertyDefinition;
    const vals = (this.value()?.value as string[] | null) ?? [];
    return (
      def.options
        ?.filter(o => vals.includes(o.value))
        .map(o => o.label)
        .join(', ') || '—'
    );
  });

  protected asString(v: PropertyValue['value']): string | null {
    return typeof v === 'string' ? v : null;
  }
}
