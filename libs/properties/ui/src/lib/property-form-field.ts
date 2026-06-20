import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FormValueControl } from '@angular/forms/signals';
import { Checkbox } from '@eam-js/components/checkbox';
import { Input } from '@eam-js/components/input';
import { InteractiveDatepicker } from '@eam-js/components/interactive-datepicker';
import { SelectComponent } from '@eam-js/components/select';
import { Textarea } from '@eam-js/components/textarea';
import {
  MultiSelectPropertyDefinition,
  PropertyDefinition,
  PropertyValue,
  SelectOption,
  SelectPropertyDefinition,
} from '@eam-js/properties/api';

@Component({
  selector: 'property-form-field',
  imports: [
    Checkbox,
    FormsModule,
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
          [placeholder]="definition().placeholder ?? ''"
          [value]="asString()"
          (input)="onStringChange($event)"
        />
      }
      @case ('textarea') {
        <textarea
          eamxTextarea
          [placeholder]="definition().placeholder ?? ''"
          [value]="asString()"
          (input)="onStringChange($event)"
        ></textarea>
      }
      @case ('number') {
        <input
          eamxInput
          type="number"
          [placeholder]="definition().placeholder ?? ''"
          [value]="asNumber()"
          (input)="onNumberChange($event)"
        />
      }
      @case ('date') {
        <eamx-interactive-datepicker
          [date]="asString()"
          [placeholder]="definition().placeholder ?? 'Select date'"
          (dateChange)="onDateChange($event)"
        />
      }
      @case ('checkbox') {
        <eamx-checkbox
          [checked]="asBool()"
          (checkedChange)="onBoolChange($event)"
        />
      }
      @case ('select') {
        <eamx-select
          bindLabel="label"
          bindValue="value"
          [items]="selectOptions()"
          [placeholder]="definition().placeholder ?? ''"
          [value]="asString()"
          (valueChange)="onSelectChange($event)"
        />
      }
      @case ('multi-select') {
        <eamx-select
          bindLabel="label"
          bindValue="value"
          [items]="selectOptions()"
          [multiple]="true"
          [placeholder]="definition().placeholder ?? ''"
          [value]="asStringArray()"
          (valueChange)="onMultiSelectChange($event)"
        />
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-1.5' },
})
export class PropertyFormField implements FormValueControl<PropertyValue> {
  readonly definition = input.required<PropertyDefinition>();
  readonly value = model<PropertyValue>({ key: '', value: null });

  protected readonly asString = computed(
    () => (this.value().value as string | null) ?? ''
  );

  protected readonly asNumber = computed(
    () => (this.value().value as number | null) ?? ''
  );

  protected readonly asBool = computed(
    () => (this.value().value as boolean | null) ?? false
  );

  protected readonly asStringArray = computed(
    () => (this.value().value as string[] | null) ?? []
  );

  protected readonly selectOptions = computed(
    () =>
      (
        this.definition() as
          | SelectPropertyDefinition
          | MultiSelectPropertyDefinition
      ).options ?? ([] as SelectOption[])
  );

  protected onStringChange(event: Event): void {
    const v = (event.target as HTMLInputElement | HTMLTextAreaElement).value;
    this.value.update(prev => ({ ...prev, value: v }));
  }

  protected onNumberChange(event: Event): void {
    const raw = (event.target as HTMLInputElement).valueAsNumber;
    this.value.update(prev => ({ ...prev, value: isNaN(raw) ? null : raw }));
  }

  protected onBoolChange(checked: boolean): void {
    this.value.update(prev => ({ ...prev, value: checked }));
  }

  protected onDateChange(date: Date | null): void {
    this.value.update(prev => ({
      ...prev,
      value: date ? date.toISOString().slice(0, 10) : null,
    }));
  }

  protected onSelectChange(selected: string | null): void {
    this.value.update(prev => ({ ...prev, value: selected }));
  }

  protected onMultiSelectChange(selected: string[] | null): void {
    this.value.update(prev => ({ ...prev, value: selected ?? [] }));
  }
}
