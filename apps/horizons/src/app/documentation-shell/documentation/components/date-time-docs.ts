import { Component } from '@angular/core';
import { DateTimeDisplayComponent } from '@vuestra/components/date-time-display';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [DemoComponents, DateTimeDisplayComponent],
  template: `
    <demo-container>
      <demo-title>Date Time Component</demo-title>
      <demo-description>
        The <code>vx-date-time</code> component formats a date in the active
        locale (<code>provideL10n</code>), e.g. the creation date of a comment.
        Nothing is rendered without a date.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <vx-date-time [date]="date" />
      </demo-section>

      <demo-section id="formats" title="Formats">
        <dl class="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
          @for (format of formats; track format.label) {
            <dt class="font-medium">{{ format.label }}</dt>
            <dd><vx-date-time [date]="date" [options]="format.options" /></dd>
          }
        </dl>
      </demo-section>

      <demo-section id="inputs" title="Input Types">
        <dl class="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
          <dt class="font-medium">ISO string</dt>
          <dd><vx-date-time date="2026-03-14T09:30:00Z" /></dd>
          <dt class="font-medium">Timestamp</dt>
          <dd><vx-date-time [date]="0" /></dd>
          <dt class="font-medium">null</dt>
          <dd><vx-date-time [date]="null" />(nothing)</dd>
        </dl>
      </demo-section>

      <api-docs>
        <ul>
          <li>
            <code>date</code>: Date | string | number | null | undefined - The
            date to show; nothing is rendered when it's empty, but
            <code>0</code> is a valid timestamp
          </li>
          <li>
            <code>options</code>: DateFormatOptions - Passed to
            <code>Intl.DateTimeFormat</code> (default:
            <code>{{ defaultOptions }}</code
            >)
          </li>
        </ul>
        <p class="mt-2">
          The host is a block element. Wrap the date in a
          <code>time</code> element with a <code>datetime</code> attribute when
          machines should read it, too.
        </p>
      </api-docs>
    </demo-container>
  `,
})
export class DateTimeDocs {
  protected readonly date = new Date(2026, 2, 14, 9, 30);
  protected readonly defaultOptions =
    "{ dateStyle: 'medium', timeStyle: 'short' }";
  protected readonly formats = [
    { label: 'Default', options: { dateStyle: 'medium', timeStyle: 'short' } },
    { label: 'Date only', options: { dateStyle: 'long' } },
    { label: 'Time only', options: { timeStyle: 'short' } },
    { label: 'Full', options: { dateStyle: 'full', timeStyle: 'medium' } },
  ] as const;
}
