import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { Checkbox } from '@eam-js/components/checkbox';
import { Input } from '@eam-js/components/input';
import { InteractiveDatepicker } from '@eam-js/components/interactive-datepicker';
import { SelectComponent } from '@eam-js/components/select';
import { Textarea } from '@eam-js/components/textarea';
import {
  MultiSelectPropertyDefinition,
  NumberPropertyDefinition,
  PropertyDefinition,
  PropertyValueType,
  RangePropertyDefinition,
  SelectOption,
  SelectPropertyDefinition,
} from '@eam-js/properties/api';

/**
 * Renders a single dynamic property as a signal-forms control.
 *
 * The `field` input is the {@link FieldTree} for the property's value (a child
 * of the host form). Native inputs, the checkbox and the select bind to it
 * directly through the `[formField]` directive; the datepicker — which does not
 * implement the signal-forms control contract — is bridged via the field's
 * value signal.
 */
@Component({
  selector: 'property-form-field',
  imports: [
    Checkbox,
    FormField,
    Input,
    InteractiveDatepicker,
    SelectComponent,
    Textarea,
  ],
  template: `
    <span class="text-sm leading-none font-medium">
      {{ definition().name }}

      @if (definition().required) {
        <span class="text-destructive">*</span>
      }
    </span>

    @switch (definition().type) {
      @case ('text') {
        <input
          eamxInput
          type="text"
          [formField]="stringField()"
          [placeholder]="definition().placeholder ?? ''"
        />
      }
      @case ('textarea') {
        <textarea
          eamxTextarea
          [formField]="stringField()"
          [placeholder]="definition().placeholder ?? ''"
        ></textarea>
      }
      @case ('number') {
        <input
          eamxInput
          type="number"
          [attr.step]="numericDef().step"
          [formField]="numberField()"
          [placeholder]="definition().placeholder ?? ''"
        />
      }
      @case ('range') {
        <div class="flex items-center gap-3">
          <input
            class="w-full"
            type="range"
            [attr.step]="numericDef().step"
            [formField]="numberField()"
          />
          <span
            class="text-muted-foreground w-10 text-right text-sm tabular-nums"
          >
            {{ state().value() }}
          </span>
        </div>
      }
      @case ('color') {
        <input
          class="border-input h-9 w-16 cursor-pointer rounded-md border bg-transparent p-1"
          type="color"
          [formField]="stringField()"
        />
      }
      @case ('date') {
        <eamx-interactive-datepicker
          [date]="dateValue()"
          [placeholder]="definition().placeholder ?? 'Select date'"
          (dateChange)="onDateChange($event)"
        />
      }
      @case ('checkbox') {
        <eamx-checkbox [formField]="boolField()" />
      }
      @case ('select') {
        <eamx-select
          bindLabel="label"
          bindValue="value"
          [formField]="selectField()"
          [items]="selectOptions()"
          [placeholder]="definition().placeholder ?? ''"
        />
      }
      @case ('multi-select') {
        <eamx-select
          bindLabel="label"
          bindValue="value"
          [formField]="multiSelectField()"
          [items]="selectOptions()"
          [multiple]="true"
          [placeholder]="definition().placeholder ?? ''"
        />
      }
    }

    @if (state().touched() && state().errors().length > 0) {
      <span class="text-destructive text-xs">
        {{ state().errors()[0].message }}
      </span>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-1.5' },
})
export class PropertyFormField {
  readonly definition = input.required<PropertyDefinition>();
  readonly field = input.required<FieldTree<PropertyValueType>>();

  protected readonly state = computed(() => this.field()());

  // The model holds a value union; each control needs a concretely-typed field
  // tree, so we narrow the shared field accordingly per property type.
  protected readonly stringField = computed(
    () => this.field() as unknown as FieldTree<string>
  );
  protected readonly numberField = computed(
    () => this.field() as unknown as FieldTree<number | null>
  );
  // `number` and `range` share the numeric min/max/step attributes.
  protected readonly numericDef = computed(
    () =>
      this.definition() as NumberPropertyDefinition | RangePropertyDefinition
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
    return typeof value === 'string' ? value : null;
  });

  protected readonly selectOptions = computed(
    () =>
      (
        this.definition() as
          | SelectPropertyDefinition
          | MultiSelectPropertyDefinition
      ).options ?? ([] as SelectOption[])
  );

  protected onDateChange(date: Date | null): void {
    this.state().value.set(date ? date.toISOString().slice(0, 10) : null);
  }
}
