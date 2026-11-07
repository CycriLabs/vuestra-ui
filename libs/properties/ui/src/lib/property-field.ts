import { Component, computed, input } from '@angular/core';
import { DateTimeDisplayComponent } from '@vuestra/components/date-time-display';
import { TranslocoDirective } from '@vuestra/core/i18n';
import {
  isEmptyPropertyValue,
  PropertyDefinition,
  PropertyValueType,
  SelectOption,
} from '@vuestra/properties/api';

/**
 * A property with its value, read-only: yes/no for checkboxes, option labels
 * for selections, the unit after numbers and links for URLs. Empty values show
 * a dash.
 */
@Component({
  selector: 'property-field',
  imports: [DateTimeDisplayComponent, TranslocoDirective],
  template: `
    <ng-container *transloco="let t; prefix: 'properties'">
      <span class="text-sm font-medium">{{ definition().name }}</span>

      <span class="text-muted-foreground text-sm" data-test="property-value">
        @if (empty()) {
          {{ t('empty') }}
        } @else {
          @switch (definition().type) {
            @case ('DATE') {
              <vx-date-time
                [date]="text()"
                [options]="{ dateStyle: 'medium' }"
              />
            }
            @case ('CHECKBOX') {
              {{ value() === true ? t('yes') : t('no') }}
            }
            @case ('COLOR') {
              <span class="inline-flex items-center gap-1.5">
                <span
                  class="border-input inline-block size-3.5 rounded-sm border"
                  [style.background-color]="text()"
                ></span>
                {{ text() }}
              </span>
            }
            @case ('URL') {
              <a
                class="text-primary break-all underline-offset-4 hover:underline"
                rel="noopener noreferrer"
                target="_blank"
                [href]="text()"
              >
                {{ text() }}
              </a>
            }
            @case ('SELECT') {
              {{ optionLabels() }}
            }
            @case ('MULTI_SELECT') {
              {{ optionLabels() }}
            }
            @default {
              {{ value() }} {{ unit() }}
            }
          }
        }
      </span>
    </ng-container>
  `,
  host: { class: 'flex flex-col gap-0.5' },
})
export class PropertyField {
  readonly definition = input.required<PropertyDefinition>();
  readonly value = input<PropertyValueType | undefined>(null);

  /** Checkboxes are never empty: no value is "no". */
  protected readonly empty = computed(
    () =>
      this.definition().type !== 'CHECKBOX' &&
      isEmptyPropertyValue(this.value())
  );

  protected readonly text = computed(() => {
    const value = this.value();
    return typeof value === 'string' ? value : '';
  });

  protected readonly unit = computed(
    () => (this.definition() as { unit?: string }).unit ?? ''
  );

  protected readonly optionLabels = computed(() => {
    const options =
      (this.definition() as { options?: SelectOption[] }).options ?? [];
    const value = this.value();
    const selected = Array.isArray(value) ? value : [value];
    return options
      .filter(option => selected.includes(option.value))
      .map(option => option.label)
      .join(', ');
  });
}
