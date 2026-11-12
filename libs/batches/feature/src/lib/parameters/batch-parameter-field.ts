import { Component, computed, input } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { BatchJobParameter } from '@vuestra/batches/api';
import { DatePicker } from '@vuestra/components/date-picker';
import { FormFieldImports } from '@vuestra/components/form-field';
import { Input } from '@vuestra/components/input';
import { Select } from '@vuestra/components/select';
import { Switch } from '@vuestra/components/switch';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { BatchParameterValue } from './batch-parameter-model';

/** The time zone of the browser, e.g. `Europe/Berlin`. */
function browserTimeZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

/**
 * The control of a job parameter, chosen by its type: a text field, a
 * selection of the allowed values, a number field, a switch, a date or a
 * date and time picker. Shows the label with a required marker, the
 * description as hint and the first validation error.
 */
@Component({
  selector: 'batch-parameter-field',
  imports: [
    DatePicker,
    FormField,
    FormFieldImports,
    Input,
    Select,
    Switch,
    TranslocoDirective,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'batches.parameters'">
      @let def = parameter();
      @if (def.type === 'BOOLEAN') {
        <div class="flex items-center gap-2">
          <vx-switch [formField]="booleanField()" [id]="controlId()" />
          <label class="text-sm font-medium" [attr.for]="controlId()">
            {{ def.label }}
          </label>
        </div>
        @if (def.description) {
          <span class="text-muted-foreground text-xs">
            {{ def.description }}
          </span>
        }
      } @else {
        <vx-form-field>
          <label vxLabel [attr.for]="controlId()">{{ def.label }}</label>
          @switch (def.type) {
            @case ('INTEGER') {
              <input
                inputmode="numeric"
                step="1"
                type="number"
                vxInput
                [formField]="numberField()"
                [id]="controlId()"
              />
            }
            @case ('DECIMAL') {
              <input
                inputmode="decimal"
                step="any"
                type="number"
                vxInput
                [formField]="numberField()"
                [id]="controlId()"
              />
            }
            @case ('DATE') {
              <vx-date-picker [formField]="dateField()" [id]="controlId()" />
            }
            @case ('DATETIME') {
              <vx-date-picker
                mode="datetime"
                [formField]="dateField()"
                [id]="controlId()"
              />
            }
            @default {
              @if (options().length > 0) {
                <vx-select
                  bindLabel="label"
                  bindValue="value"
                  [ariaLabel]="def.label"
                  [clearable]="!def.required"
                  [formField]="textField()"
                  [id]="controlId()"
                  [items]="options()"
                  [searchable]="options().length > 8"
                />
              } @else {
                <input
                  autocomplete="off"
                  type="text"
                  vxInput
                  [formField]="textField()"
                  [id]="controlId()"
                />
              }
            }
          }
          @if (def.type === 'DATETIME') {
            <vx-hint>
              @if (def.description) {
                {{ def.description }} ·
              }
              {{ t('time-zone-hint', { zone: timeZone }) }}
            </vx-hint>
          } @else if (def.description) {
            <vx-hint>{{ def.description }}</vx-hint>
          }
        </vx-form-field>
      }
    </ng-container>
  `,
  host: { class: 'flex flex-col gap-1.5' },
})
export class BatchParameterField {
  readonly parameter = input.required<BatchJobParameter>();
  readonly field = input.required<FieldTree<BatchParameterValue>>();
  /** Prefix of the control's ID, to keep IDs unique across forms. */
  readonly idPrefix = input('batch-parameter');

  /** Date-time values are entered in the user's own zone. */
  protected readonly timeZone = browserTimeZone();

  protected readonly controlId = computed(
    () => `${this.idPrefix()}-${this.parameter().name}`
  );
  protected readonly options = computed(() =>
    this.parameter().allowedValues.map(value => ({ value, label: value }))
  );

  // the model holds a union of values; each control needs the type it binds
  protected readonly textField = computed(
    () => this.field() as unknown as FieldTree<string>
  );
  protected readonly numberField = computed(
    () => this.field() as unknown as FieldTree<number | null>
  );
  protected readonly booleanField = computed(
    () => this.field() as unknown as FieldTree<boolean>
  );
  protected readonly dateField = computed(
    () => this.field() as unknown as FieldTree<Date | null>
  );
}
