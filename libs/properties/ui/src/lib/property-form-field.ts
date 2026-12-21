import { Component, computed, input } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { Checkbox } from '@vuestra/components/checkbox';
import { DatePicker } from '@vuestra/components/date-picker';
import { FormFieldImports } from '@vuestra/components/form-field';
import { Input } from '@vuestra/components/input';
import { Select } from '@vuestra/components/select';
import { Textarea } from '@vuestra/components/textarea';
import {
  PropertyDefinition,
  PropertyValueType,
  SelectOption,
} from '@vuestra/properties/api';
import { format, isValid, parseISO } from 'date-fns';

/** Settings of numeric and text definitions, which the union narrows away. */
interface PropertySettings {
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  rows?: number;
  options?: SelectOption[];
}

/**
 * Renders a single dynamic property as a signal-forms control.
 *
 * The `field` input is the {@link FieldTree} for the property's value (a child
 * of the host form). Controls inside a `vx-form-field` show the generic
 * translated message of the first validation error; the date picker is
 * bridged via the field's value, which holds an ISO date (`yyyy-MM-dd`).
 */
@Component({
  selector: 'property-form-field',
  imports: [
    Checkbox,
    DatePicker,
    FormField,
    FormFieldImports,
    Input,
    Select,
    Textarea,
  ],
  template: `
    @let def = definition();
    @switch (def.type) {
      @case ('CHECKBOX') {
        <div class="flex items-center gap-2">
          <vx-checkbox [formField]="boolField()" [id]="controlId()" />
          <label class="text-sm font-medium" [attr.for]="controlId()">
            {{ def.name }}
          </label>
        </div>
        @if (def.description) {
          <span class="text-muted-foreground text-xs">
            {{ def.description }}
          </span>
        }
      }
      @case ('RANGE') {
        <label class="text-sm font-medium" [attr.for]="controlId()">
          {{ def.name }}
        </label>
        <div class="flex items-center gap-3">
          <input
            class="w-full"
            type="range"
            [attr.step]="settings().step"
            [formField]="numberField()"
            [id]="controlId()"
          />
          <span
            class="text-muted-foreground min-w-10 text-right text-sm tabular-nums"
          >
            {{ state().value() }} {{ settings().unit ?? '' }}
          </span>
        </div>
      }
      @case ('COLOR') {
        <label class="text-sm font-medium" [attr.for]="controlId()">
          {{ def.name }}
        </label>
        <input
          class="border-border h-9 w-16 cursor-pointer rounded-md border bg-transparent p-1"
          type="color"
          [formField]="stringField()"
          [id]="controlId()"
        />
      }
      @default {
        <vx-form-field>
          <label vxLabel [attr.for]="controlId()">{{ def.name }}</label>
          @switch (def.type) {
            @case ('TEXTAREA') {
              <textarea
                vxTextarea
                [formField]="stringField()"
                [id]="controlId()"
                [placeholder]="def.placeholder ?? ''"
                [rows]="settings().rows ?? 3"
              ></textarea>
            }
            @case ('NUMBER') {
              <div class="flex items-center gap-2">
                <input
                  type="number"
                  vxInput
                  [attr.step]="settings().step"
                  [formField]="numberField()"
                  [id]="controlId()"
                  [placeholder]="def.placeholder ?? ''"
                />
                @if (settings().unit; as unit) {
                  <span class="text-muted-foreground text-sm">{{ unit }}</span>
                }
              </div>
            }
            @case ('DATE') {
              <vx-date-picker
                [id]="controlId()"
                [placeholder]="def.placeholder"
                [value]="dateValue()"
                (valueChange)="onDateChange($event)"
              />
            }
            @case ('SELECT') {
              <vx-select
                bindLabel="label"
                bindValue="value"
                [formField]="selectField()"
                [id]="controlId()"
                [items]="options()"
                [placeholder]="def.placeholder ?? ''"
              />
            }
            @case ('MULTI_SELECT') {
              <vx-select
                bindLabel="label"
                bindValue="value"
                [formField]="multiSelectField()"
                [id]="controlId()"
                [items]="options()"
                [multiple]="true"
                [placeholder]="def.placeholder ?? ''"
              />
            }
            @default {
              <input
                vxInput
                [formField]="stringField()"
                [id]="controlId()"
                [placeholder]="def.placeholder ?? ''"
                [type]="def.type === 'URL' ? 'url' : 'text'"
              />
            }
          }
          @if (def.description) {
            <vx-hint>{{ def.description }}</vx-hint>
          }
        </vx-form-field>
      }
    }
  `,
  host: { class: 'flex flex-col gap-1.5' },
})
export class PropertyFormField {
  readonly definition = input.required<PropertyDefinition>();
  readonly field = input.required<FieldTree<PropertyValueType>>();
  /** Prefix of the control's ID, to keep IDs unique across forms. */
  readonly idPrefix = input('property');

  protected readonly controlId = computed(
    () => `${this.idPrefix()}-${this.definition().key}`
  );
  protected readonly state = computed(() => this.field()());
  protected readonly settings = computed(
    () => this.definition() as PropertySettings
  );
  protected readonly options = computed(() => this.settings().options ?? []);

  // The model holds a value union; each control needs a concretely-typed field
  // tree, so we narrow the shared field accordingly per property type.
  protected readonly stringField = computed(
    () => this.field() as unknown as FieldTree<string>
  );
  protected readonly numberField = computed(
    () => this.field() as unknown as FieldTree<number | null>
  );
  protected readonly boolField = computed(
    () => this.field() as unknown as FieldTree<boolean>
  );
  protected readonly selectField = computed(
    () => this.field() as unknown as FieldTree<string | null>
  );
  protected readonly multiSelectField = computed(
    () => this.field() as unknown as FieldTree<string[]>
  );

  protected readonly dateValue = computed(() => {
    const value = this.state().value();
    const date = typeof value === 'string' ? parseISO(value) : null;
    return date && isValid(date) ? date : null;
  });

  protected onDateChange(date: Date | null): void {
    this.state().value.set(date ? format(date, 'yyyy-MM-dd') : null);
    this.state().markAsTouched();
  }
}
