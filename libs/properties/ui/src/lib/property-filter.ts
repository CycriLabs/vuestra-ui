import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, input, model } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { Checkbox } from '@vuestra/components/checkbox';
import { DatePicker } from '@vuestra/components/date-picker';
import { FormFieldImports } from '@vuestra/components/form-field';
import { Icon } from '@vuestra/components/icon';
import { Input } from '@vuestra/components/input';
import { Select } from '@vuestra/components/select';
import { TranslocoDirective } from '@vuestra/core/i18n';
import {
  countPropertyFilters,
  decodeOptionsFilter,
  decodeRangeFilter,
  encodeOptionsFilter,
  encodeRangeFilter,
  isFilterableProperty,
  PropertyDefinition,
  PropertyFilters,
  SelectOption,
} from '@vuestra/properties/api';
import { format, isValid, parseISO } from 'date-fns';

function toDate(value: string | null): Date | null {
  const date = value ? parseISO(value) : null;
  return date && isValid(date) ? date : null;
}

/**
 * Filters by properties: one control per filterable definition, i.e. "only
 * with" for checkboxes, a from/to range for numbers and dates, the options of
 * selections and contained text for texts and links. The filters are encoded
 * as for the `prop.<key>` query parameters of the backend; empty filters are
 * removed. Renders nothing without filterable definitions.
 */
@Component({
  selector: 'property-filter',
  imports: [
    Button,
    Checkbox,
    DatePicker,
    FormFieldImports,
    Icon,
    Input,
    NgTemplateOutlet,
    Select,
    TranslocoDirective,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'properties.filter'">
      @for (def of filterable(); track def.key) {
        @let filter = filters()[def.key] ?? '';
        @let id = idPrefix() + '-' + def.key;
        @switch (def.type) {
          @case ('CHECKBOX') {
            <div class="flex items-center gap-2" data-test="property-filter">
              <vx-checkbox
                [checked]="filter === 'true'"
                [id]="id"
                (checkedChange)="set(def.key, $event ? 'true' : null)"
              />
              <label class="text-sm" [attr.for]="id">
                {{ t('only', { name: def.name }) }}
              </label>
            </div>
          }
          @case ('NUMBER') {
            <ng-container
              *ngTemplateOutlet="numberRange; context: { $implicit: def }"
            />
          }
          @case ('RANGE') {
            <ng-container
              *ngTemplateOutlet="numberRange; context: { $implicit: def }"
            />
          }
          @case ('DATE') {
            @let range = decodeRange(filter);
            <fieldset class="flex flex-col gap-1.5" data-test="property-filter">
              <legend class="mb-1.5 text-sm font-medium">{{ def.name }}</legend>
              <div class="grid grid-cols-2 gap-2">
                <vx-date-picker
                  [ariaLabel]="t('from', { name: def.name })"
                  [placeholder]="t('fromPlaceholder')"
                  [value]="toDate(range.min)"
                  (valueChange)="setDateRange(def.key, $event, range.max)"
                />
                <vx-date-picker
                  [ariaLabel]="t('to', { name: def.name })"
                  [placeholder]="t('toPlaceholder')"
                  [value]="toDate(range.max)"
                  (valueChange)="setDateRange(def.key, range.min, $event)"
                />
              </div>
            </fieldset>
          }
          @case ('SELECT') {
            <ng-container
              *ngTemplateOutlet="optionsFilter; context: { $implicit: def }"
            />
          }
          @case ('MULTI_SELECT') {
            <ng-container
              *ngTemplateOutlet="optionsFilter; context: { $implicit: def }"
            />
          }
          @default {
            <vx-form-field data-test="property-filter">
              <label vxLabel [attr.for]="id">{{ def.name }}</label>
              <input
                type="search"
                vxInput
                [id]="id"
                [placeholder]="t('contains')"
                [value]="filter"
                (input)="set(def.key, $any($event.target).value)"
              />
            </vx-form-field>
          }
        }
      }

      @if (count() > 0) {
        <button
          class="self-start"
          data-test="reset-property-filters"
          size="sm"
          type="button"
          variant="link"
          vx-button
          (click)="reset()"
        >
          <vx-icon>filter_alt_off</vx-icon> {{ t('reset') }}
        </button>
      }

      <ng-template #numberRange let-def>
        @let range = decodeRange(filters()[def.key]);
        <fieldset class="flex flex-col gap-1.5" data-test="property-filter">
          <legend class="mb-1.5 text-sm font-medium">
            {{ def.name }}
            @if (def.unit) {
              <span class="text-muted-foreground">({{ def.unit }})</span>
            }
          </legend>
          <div class="grid grid-cols-2 gap-2">
            <input
              type="number"
              vxInput
              [attr.aria-label]="t('from', { name: def.name })"
              [placeholder]="t('fromPlaceholder')"
              [value]="range.min ?? ''"
              (input)="setRange(def.key, $any($event.target).value, range.max)"
            />
            <input
              type="number"
              vxInput
              [attr.aria-label]="t('to', { name: def.name })"
              [placeholder]="t('toPlaceholder')"
              [value]="range.max ?? ''"
              (input)="setRange(def.key, range.min, $any($event.target).value)"
            />
          </div>
        </fieldset>
      </ng-template>

      <ng-template #optionsFilter let-def>
        <vx-form-field data-test="property-filter">
          <label vxLabel [attr.for]="idPrefix() + '-' + def.key">
            {{ def.name }}
          </label>
          <vx-select
            bindLabel="label"
            bindValue="value"
            [id]="idPrefix() + '-' + def.key"
            [items]="optionsOf(def)"
            [multiple]="true"
            [placeholder]="t('any')"
            [value]="decodeOptions(filters()[def.key])"
            (valueChange)="setOptions(def.key, $any($event))"
          />
        </vx-form-field>
      </ng-template>
    </ng-container>
  `,
  host: { class: 'flex flex-col gap-3' },
})
export class PropertyFilter {
  readonly definitions = input.required<readonly PropertyDefinition[]>();
  readonly filters = model<PropertyFilters>({});
  /** Prefix of the controls' IDs, to keep IDs unique on a page. */
  readonly idPrefix = input('property-filter');

  protected readonly filterable = computed(() =>
    this.definitions().filter(isFilterableProperty)
  );

  /** How many filters are set. */
  readonly count = computed(() =>
    countPropertyFilters(this.definitions(), this.filters())
  );

  protected readonly decodeRange = decodeRangeFilter;
  protected readonly decodeOptions = decodeOptionsFilter;
  protected readonly toDate = toDate;

  protected optionsOf(def: PropertyDefinition): SelectOption[] {
    return (def as { options?: SelectOption[] }).options ?? [];
  }

  protected set(key: string, value: string | null): void {
    this.filters.update(filters => {
      const others = { ...filters };
      delete others[key];
      return value?.trim() ? { ...others, [key]: value } : others;
    });
  }

  protected setRange(
    key: string,
    min: string | null,
    max: string | null
  ): void {
    this.set(key, encodeRangeFilter(min, max));
  }

  protected setDateRange(
    key: string,
    min: Date | string | null,
    max: Date | string | null
  ): void {
    const iso = (value: Date | string | null) =>
      value instanceof Date ? format(value, 'yyyy-MM-dd') : value;
    this.set(key, encodeRangeFilter(iso(min), iso(max)));
  }

  protected setOptions(key: string, values: string[] | null): void {
    this.set(key, encodeOptionsFilter(values));
  }

  protected reset(): void {
    this.filters.set({});
  }
}
