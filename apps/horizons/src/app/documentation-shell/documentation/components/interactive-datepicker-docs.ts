import { Component, computed, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { InteractiveDatepicker } from '@eam-js/components/interactive-datepicker';
import { DateFormatOptions } from '@eam-js/core/l10n';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [FormField, DemoComponents, InteractiveDatepicker],
  template: `
    <demo-container>
      <demo-title>Interactive Datepicker Component</demo-title>
      <demo-description>
        The <code>vx-interactive-datepicker</code> component displays a
        formatted date that opens a datepicker when clicked. This is useful for
        inline date editing in forms, tables, or detail views.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <p class="mb-2">Click on the date to open the datepicker:</p>
        <vx-interactive-datepicker
          [date]="basicDate()"
          (dateChange)="onBasicDateChange($event)"
        />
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
          [date]="customDate()"
          [options]="customOptions()"
          (dateChange)="onCustomDateChange($event)"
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
          [date]="nullDate()"
          (dateChange)="onNullDateChange($event)"
        />
        <p class="mt-2 text-sm text-gray-600">
          Selected date: {{ nullDate()?.toISOString() || 'None' }}
        </p>
      </demo-section>

      <demo-section id="string-date" title="String Date Input">
        <p class="mb-2">
          The component also accepts string or number date values:
        </p>
        <vx-interactive-datepicker [date]="stringDate" />
      </demo-section>

      <api-docs>
        <h3 class="mb-2 text-lg font-semibold">Inputs</h3>
        <ul>
          <li>
            <code>date</code>: Date | string | number | null | undefined - The
            date value to display
          </li>
          <li>
            <code>options</code>: DateFormatOptions - Locale-aware format
            options (default: <code>{{ defaultOptionsLabel }}</code
            >)
          </li>
          <li>
            <code>placeholder</code>: string - Placeholder text when date is
            null/undefined (default: 'Select date')
          </li>
        </ul>
        <h3 class="mt-4 mb-2 text-lg font-semibold">Outputs</h3>
        <ul>
          <li>
            <code>dateChange</code>: EventEmitter&lt;Date | null&gt; - Emitted
            when the date changes
          </li>
        </ul>
        <h3 class="mt-4 mb-2 text-lg font-semibold">Accessibility</h3>
        <ul>
          <li>
            The button has an <code>aria-label</code> that announces the current
            date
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
  protected readonly stringDate = '2024-12-25';

  onBasicDateChange(date: Date | null) {
    this.basicDate.set(date);
  }

  onCustomDateChange(date: Date | null) {
    this.customDate.set(date);
  }

  onNullDateChange(date: Date | null) {
    this.nullDate.set(date);
  }
}
