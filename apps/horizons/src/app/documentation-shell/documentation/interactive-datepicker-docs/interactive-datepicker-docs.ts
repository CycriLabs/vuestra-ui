import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, FormControl, ReactiveFormsModule } from '@angular/forms';
import { InteractiveDatepickerComponent } from '@eam-js/components/interactive-datepicker';
import { map } from 'rxjs';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [
    ReactiveFormsModule,
    DemoComponents,
    InteractiveDatepickerComponent,
  ],
  template: `
    <demo-container>
      <demo-title>Interactive Datepicker Component</demo-title>
      <demo-description>
        The <code>eamx-interactive-datepicker</code> component displays a
        formatted date that opens a Material datepicker when clicked. This is
        useful for inline date editing in forms, tables, or detail views.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <p class="mb-2">Click on the date to open the datepicker:</p>
        <eamx-interactive-datepicker
          [date]="basicDate()"
          (dateChange)="onBasicDateChange($event)"
        />
        <p class="mt-2 text-sm text-gray-600">
          Selected date: {{ basicDate()?.toISOString() || 'None' }}
        </p>
      </demo-section>

      <demo-section id="custom-format" title="Custom Format">
        <p class="mb-2">
          Customize the date format using the <code>format</code> input:
        </p>
        <eamx-interactive-datepicker
          [date]="customDate()"
          [format]="dateFormat()"
          (dateChange)="onCustomDateChange($event)"
        />

        <ng-template demo-controls>
          <form [formGroup]="formatOptions">
            <label>
              Format:
              <select formControlName="format">
                <option value="yyyy-MM-dd">yyyy-MM-dd</option>
                <option value="MM/dd/yyyy">MM/dd/yyyy</option>
                <option value="dd.MM.yyyy">dd.MM.yyyy</option>
                <option value="MMMM d, yyyy">MMMM d, yyyy</option>
                <option value="yyyy-MM-dd HH:mm">yyyy-MM-dd HH:mm</option>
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
        <eamx-interactive-datepicker
          [date]="nullDate()"
          [placeholder]="'Click to select a date'"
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
        <eamx-interactive-datepicker [date]="stringDate" [format]="'medium'" />
      </demo-section>

      <api-docs>
        <h3 class="mb-2 text-lg font-semibold">Inputs</h3>
        <ul>
          <li>
            <code>date</code>: Date | string | number | null | undefined - The
            date value to display
          </li>
          <li>
            <code>format</code>: string - The date format string (default:
            'yyyy-MM-dd')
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
          <li>Uses native Material datepicker for date selection</li>
        </ul>
      </api-docs>
    </demo-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InteractiveDatepickerDocs {
  private readonly formatControl = new FormControl<string>('yyyy-MM-dd');

  protected readonly formatOptions = inject(FormBuilder).group({
    format: this.formatControl,
  });

  protected readonly dateFormat = toSignal(
    this.formatControl.valueChanges.pipe(map(v => v || 'yyyy-MM-dd')),
    { initialValue: 'yyyy-MM-dd' }
  );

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
