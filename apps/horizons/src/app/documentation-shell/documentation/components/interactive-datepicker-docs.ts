import { Component, computed, signal } from '@angular/core';
import {
  disabled,
  FormField,
  form,
  minDate,
  readonly,
  required,
} from '@angular/forms/signals';
import { Checkbox } from '@vuestra/components/checkbox';
import { startOfDay } from '@vuestra/components/date-picker';
import { FormFieldImports } from '@vuestra/components/form-field';
import { InteractiveDatepicker } from '@vuestra/components/interactive-datepicker';
import { DateFormatOptions } from '@vuestra/core/l10n';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [
    Checkbox,
    DemoComponents,
    FormField,
    FormFieldImports,
    InteractiveDatepicker,
  ],
  template: `
    <demo-container>
      <demo-title>Interactive Datepicker Component</demo-title>
      <demo-description>
        The <code>vx-interactive-datepicker</code> component displays a
        formatted date that opens a datepicker when clicked. This is useful for
        inline date editing in forms, tables, or detail views. It implements
        <code>FormValueControl&lt;Date | null&gt;</code>, so it can be bound
        with <code>[(value)]</code> or <code>[formField]</code>.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <p class="mb-2">Click on the date to open the datepicker:</p>
        <vx-interactive-datepicker [(value)]="basicDate" />
        <p class="mt-2 text-sm text-gray-600">
          Selected date: {{ basicDate()?.toISOString() || 'None' }}
        </p>
      </demo-section>

      <demo-section id="custom-format" title="Custom Format">
        <p class="mb-2">
          Customize the date format using the <code>options</code> input. The
          date is formatted according to the active locale:
        </p>
        <vx-interactive-datepicker
          [options]="customOptions()"
          [(value)]="customDate"
        />

        <ng-template demo-controls>
          <form>
            <label>
              Date style:
              <select [formField]="optionsForm.dateStyle">
                <option value="short">short</option>
                <option value="medium">medium</option>
                <option value="long">long</option>
                <option value="full">full</option>
              </select>
            </label>
            <label>
              Time style:
              <select [formField]="optionsForm.timeStyle">
                <option value="none">none</option>
                <option value="short">short</option>
                <option value="medium">medium</option>
                <option value="long">long</option>
                <option value="full">full</option>
              </select>
            </label>
          </form>
        </ng-template>
      </demo-section>

      <demo-section id="placeholder" title="Placeholder">
        <p class="mb-2">Show a placeholder when no date is selected:</p>
        <vx-interactive-datepicker
          placeholder="Click to select a date"
          [(value)]="nullDate"
        />
        <p class="mt-2 text-sm text-gray-600">
          Selected date: {{ nullDate()?.toISOString() || 'None' }}
        </p>
      </demo-section>

      <demo-section id="signal-forms" title="Signal Forms">
        <p class="mb-2">
          With <code>[formField]</code> the field state applies: required,
          <code>minDate()</code> (earlier days are disabled), errors after the
          date was left, <code>disabled()</code> and <code>readonly()</code>.
          Inside <code>vx-form-field</code>, a label with <code>for</code> names
          the date.
        </p>
        <vx-form-field class="max-w-xs">
          <label for="follow-up" vxLabel>Follow-up</label>
          <vx-interactive-datepicker
            id="follow-up"
            placeholder="Pick a follow-up date"
            [formField]="followUpForm.followUp"
          />
          <vx-hint>Today or later.</vx-hint>
        </vx-form-field>

        <ng-template demo-controls>
          <div class="flex flex-col gap-2">
            <div class="flex items-center gap-2 text-sm">
              <vx-checkbox
                id="follow-up-disabled"
                [(checked)]="followUpDisabled"
              />
              <label for="follow-up-disabled">Disabled</label>
            </div>
            <div class="flex items-center gap-2 text-sm">
              <vx-checkbox
                id="follow-up-readonly"
                [(checked)]="followUpReadonly"
              />
              <label for="follow-up-readonly">Read-only</label>
            </div>
          </div>
        </ng-template>
      </demo-section>

      <api-docs>
        <h3 class="mb-2 text-lg font-semibold">Inputs</h3>
        <ul>
          <li>
            <code>value</code>: model&lt;Date | null&gt; - The picked date; with
            <code>[formField]</code> the field value
          </li>
          <li>
            <code>options</code>: DateFormatOptions - Locale-aware format
            options (default: <code>{{ defaultOptionsLabel }}</code
            >)
          </li>
          <li>
            <code>placeholder</code>: string - Placeholder text when no date is
            picked (default: 'Select date')
          </li>
          <li>
            <code>min</code>, <code>max</code>: Date - Limits of the calendar;
            set by <code>[formField]</code> from <code>minDate()</code> and
            <code>maxDate()</code>
          </li>
          <li>
            <code>disabled</code>, <code>readonly</code>: boolean - The calendar
            doesn't open; read-only stays focusable
          </li>
          <li>
            <code>id</code>, <code>ariaLabel</code>,
            <code>ariaLabelledby</code>, <code>ariaDescribedby</code> - Set on
            the trigger button
          </li>
        </ul>
        <h3 class="mt-4 mb-2 text-lg font-semibold">Outputs</h3>
        <ul>
          <li>
            <code>touch</code>: output&lt;void&gt; - The date was left; marks
            the bound field as touched
          </li>
        </ul>
        <h3 class="mt-4 mb-2 text-lg font-semibold">Accessibility</h3>
        <ul>
          <li>
            The date is a button that opens a dialog; read-only sets
            <code>aria-disabled</code>, an invalid field
            <code>aria-invalid</code>
          </li>
          <li>Keyboard accessible with focus indicators</li>
          <li>
            Opens the calendar of <code>vx-date-picker</code>, keyboard operable
          </li>
        </ul>
      </api-docs>
    </demo-container>
  `,
})
export class InteractiveDatepickerDocs {
  protected readonly defaultOptionsLabel = "{ dateStyle: 'medium' }";

  protected readonly optionsModel = signal<{
    dateStyle: NonNullable<DateFormatOptions['dateStyle']>;
    timeStyle: NonNullable<DateFormatOptions['timeStyle']> | 'none';
  }>({
    dateStyle: 'medium',
    timeStyle: 'none',
  });
  protected readonly optionsForm = form(this.optionsModel);
  protected readonly customOptions = computed<DateFormatOptions>(() => {
    const { dateStyle, timeStyle } = this.optionsModel();
    return timeStyle === 'none' ? { dateStyle } : { dateStyle, timeStyle };
  });

  protected readonly basicDate = signal<Date | null>(new Date());
  protected readonly customDate = signal<Date | null>(new Date());
  protected readonly nullDate = signal<Date | null>(null);

  protected readonly followUpDisabled = signal(false);
  protected readonly followUpReadonly = signal(false);
  protected readonly followUpForm = form(
    signal({ followUp: null as Date | null }),
    path => {
      required(path.followUp);
      minDate(path.followUp, () => startOfDay(new Date()));
      disabled(path.followUp, () => this.followUpDisabled());
      readonly(path.followUp, () => this.followUpReadonly());
    }
  );
}
