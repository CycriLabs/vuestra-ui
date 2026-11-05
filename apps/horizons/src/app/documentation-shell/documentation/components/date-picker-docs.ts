import { Component, signal, WritableSignal } from '@angular/core';
import { form, FormField, minDate } from '@angular/forms/signals';
import {
  addMonths,
  DatePicker,
  DatePickerCalendar,
  DatePickerMode,
  DateRange,
  DateRangePicker,
  maxDateRange,
  minDateRange,
  startOfDay,
} from '@vuestra/components/date-picker';
import { FormFieldImports } from '@vuestra/components/form-field';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [
    DatePicker,
    DatePickerCalendar,
    DateRangePicker,
    DemoComponents,
    FormField,
    FormFieldImports,
  ],
  template: `
    <demo-container>
      <demo-title>Date Picker</demo-title>
      <demo-description>
        <code>vx-date-picker</code> is a text field for a date, a time, both, a
        month or a year, with a popup to pick it;
        <code>vx-date-range-picker</code> picks a range of days. Typed text is
        parsed in the format of the locale (e.g. <code>27.10.2026</code> in
        German, ISO dates always work), invalid text is reported as a
        <code>parse</code> error to the form field. Alt+ArrowDown opens the
        popup, Escape closes it. Both implement
        <code>FormValueControl</code> and work with
        <code>[formField]</code> inside <code>vx-form-field</code>.
      </demo-description>

      <demo-section id="modes" title="Modes">
        <div class="grid max-w-xl gap-4 sm:grid-cols-2">
          @for (mode of modes; track mode) {
            <vx-form-field>
              <label vxLabel [for]="'mode-' + mode">{{ mode }}</label>
              <vx-date-picker
                [id]="'mode-' + mode"
                [mode]="mode"
                [(value)]="values[mode]"
              />
              <vx-hint>{{ values[mode]()?.toString() ?? 'none' }}</vx-hint>
            </vx-form-field>
          }
          <vx-form-field>
            <label for="range" vxLabel>range</label>
            <vx-date-range-picker id="range" [(value)]="pickedRange" />
            <vx-hint>
              {{ pickedRange()?.start?.toDateString() ?? '…' }} –
              {{ pickedRange()?.end?.toDateString() ?? '…' }}
            </vx-hint>
          </vx-form-field>
          <vx-form-field>
            <label for="disabled" vxLabel>disabled</label>
            <vx-date-picker disabled id="disabled" [value]="today" />
          </vx-form-field>
        </div>
      </demo-section>

      <demo-section id="schema-limits" title="Limits from the Schema">
        <p>
          With <code>[formField]</code>, the limits come from the schema:
          <code>minDate()</code> and <code>maxDate()</code> of
          <code>&#64;angular/forms/signals</code> for a date,
          <code>minDateRange()</code> and <code>maxDateRange()</code> of
          <code>&#64;vuestra/components/date-picker</code> for a range. They
          disable the days outside the limits in the calendar and report
          <code>minDate</code> / <code>maxDate</code> errors, e.g. for typed
          dates.
        </p>
        <div class="grid max-w-xl gap-4 sm:grid-cols-2">
          <vx-form-field>
            <label for="schema-start" vxLabel>Start</label>
            <vx-date-picker id="schema-start" [formField]="limits.start" />
            <vx-hint>Today or later.</vx-hint>
          </vx-form-field>
          <vx-form-field>
            <label for="schema-trip" vxLabel>Trip</label>
            <vx-date-range-picker id="schema-trip" [formField]="limits.trip" />
            <vx-hint>Within the next 3 months.</vx-hint>
          </vx-form-field>
        </div>
        <docs-code-block class="mt-4" language="ts" [code]="limitsCode" />
      </demo-section>

      <h2 class="mt-8 text-lg font-semibold">Calendar</h2>
      <p class="mb-4">
        The popup uses <code>vx-date-picker-calendar</code>, which can also be
        used on its own. It follows the WAI-ARIA date picker dialog pattern: the
        arrow keys move by day and week, Home and End to the start and end of
        the week, PageUp and PageDown by month (with Shift by year), Enter and
        Space pick the focused day. The header switches to the month and year
        views.
      </p>

      <demo-section id="date" title="Date">
        <div class="w-72 rounded-md border p-3">
          <vx-date-picker-calendar [(selected)]="date" />
        </div>
        <p class="text-muted-foreground mt-2 text-xs">
          Picked: {{ date()?.toDateString() ?? 'none' }}
        </p>
      </demo-section>

      <demo-section id="limits" title="Min, Max and Filter">
        <p>
          <code>min</code> and <code>max</code> limit the dates and the
          navigation; <code>dateFilter</code> disables single days, here the
          weekends.
        </p>
        <div class="w-72 rounded-md border p-3">
          <vx-date-picker-calendar
            [dateFilter]="weekdays"
            [max]="max"
            [min]="min"
            [(selected)]="limited"
          />
        </div>
      </demo-section>

      <demo-section id="range" title="Range">
        <div class="w-72 rounded-md border p-3">
          <vx-date-picker-calendar selectionMode="range" [(range)]="range" />
        </div>
        <p class="text-muted-foreground mt-2 text-xs">
          Picked: {{ range()?.start?.toDateString() ?? '…' }} –
          {{ range()?.end?.toDateString() ?? '…' }}
        </p>
      </demo-section>

      <demo-section id="month-year" title="Month and Year">
        <div class="flex flex-wrap gap-4">
          <div class="w-72 rounded-md border p-3">
            <vx-date-picker-calendar pickView="month" [(selected)]="month" />
          </div>
          <div class="w-72 rounded-md border p-3">
            <vx-date-picker-calendar pickView="year" [(selected)]="year" />
          </div>
        </div>
      </demo-section>

      <api-docs>
        <h3 class="font-semibold">vx-date-picker</h3>
        <ul>
          <li>
            <code>value</code>: model&lt;Date | null&gt; - The picked date; with
            <code>[formField]</code> the field value
          </li>
          <li>
            <code>mode</code>: 'date' | 'time' | 'datetime' | 'month' | 'year'
          </li>
          <li>
            <code>min</code>, <code>max</code>, <code>dateFilter</code>,
            <code>startAt</code>, <code>locale</code>,
            <code>firstDayOfWeek</code> - Passed to the calendar; the format
            follows the locale
          </li>
          <li>
            <code>placeholder</code>: string - The format of the locale by
            default
          </li>
          <li>
            <code>id</code>, <code>ariaLabel</code>, <code>disabled</code>,
            <code>readonly</code>, <code>required</code>, <code>size</code>,
            <code>expanded</code>
          </li>
        </ul>
        <h3 class="font-semibold">vx-date-range-picker</h3>
        <ul>
          <li>
            <code>value</code>: model&lt;DateRange | null&gt; - Start and end
            day
          </li>
          <li>
            <code>minDate</code>, <code>maxDate</code>: Date | null - Limits of
            the days; by default the ones of <code>minDateRange()</code> and
            <code>maxDateRange()</code> in the schema of the bound field
          </li>
          <li>
            <code>dateFilter</code>, <code>startLabel</code>,
            <code>endLabel</code> and the inputs of <code>vx-date-picker</code>
          </li>
        </ul>
        <h3 class="font-semibold">vx-date-picker-calendar</h3>
        <ul>
          <li>
            <code>selectionMode</code>: 'single' | 'range' - Pick a date or a
            range of days
          </li>
          <li>
            <code>pickView</code>: 'day' | 'month' | 'year' - The view in which
            a single date is picked
          </li>
          <li>
            <code>selected</code>: model&lt;Date | null&gt; - The picked date
          </li>
          <li>
            <code>range</code>: model&lt;DateRange | null&gt; - The picked range
          </li>
          <li>
            <code>min</code>, <code>max</code>: Date | null - Limits of the
            dates
          </li>
          <li>
            <code>dateFilter</code>: (date: Date) =&gt; boolean - Disables the
            days for which it returns <code>false</code>
          </li>
          <li>
            <code>startAt</code>: Date | null - Shown when nothing is picked
          </li>
          <li>
            <code>locale</code>, <code>firstDayOfWeek</code>,
            <code>today</code> - Like <code>vx-calendar</code>
          </li>
          <li>
            <code>selectionDone</code>: output&lt;void&gt; - A date or the end
            of a range was picked
          </li>
        </ul>
      </api-docs>
    </demo-container>
  `,
})
export class DatePickerDocs {
  protected readonly modes: DatePickerMode[] = [
    'date',
    'datetime',
    'time',
    'month',
    'year',
  ];
  protected readonly values: Record<
    DatePickerMode,
    WritableSignal<Date | null>
  > = {
    date: signal(new Date()),
    datetime: signal(null),
    time: signal(null),
    month: signal(null),
    year: signal(null),
  };
  protected readonly pickedRange = signal<DateRange | null>(null);
  protected readonly today = new Date();
  protected readonly date = signal<Date | null>(null);
  protected readonly limited = signal<Date | null>(null);
  protected readonly range = signal<DateRange | null>(null);
  protected readonly month = signal<Date | null>(null);
  protected readonly year = signal<Date | null>(null);
  protected readonly min = new Date(
    new Date().getFullYear(),
    new Date().getMonth(),
    5
  );
  protected readonly max = new Date(
    new Date().getFullYear(),
    new Date().getMonth() + 1,
    20
  );

  protected readonly limits = form(
    signal({ start: null as Date | null, trip: null as DateRange | null }),
    path => {
      minDate(path.start, () => startOfDay(new Date()));
      minDateRange(path.trip, () => startOfDay(new Date()));
      maxDateRange(path.trip, () => addMonths(startOfDay(new Date()), 3));
    }
  );
  protected readonly limitsCode = `form(model, path => {
  minDate(path.start, () => startOfDay(new Date()));
  minDateRange(path.trip, () => startOfDay(new Date()));
  maxDateRange(path.trip, () => addMonths(startOfDay(new Date()), 3));
});`;

  protected readonly weekdays = (date: Date) =>
    date.getDay() !== 0 && date.getDay() !== 6;
}
