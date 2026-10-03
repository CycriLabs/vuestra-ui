import { Component, input } from '@angular/core';
import { DateFormatOptions, TranslocoDatePipe } from '@eam-js/core/l10n';

@Component({
  selector: 'eamx-date-time',
  imports: [TranslocoDatePipe],
  template: `
    @let value = date();
    @if (value || value === 0) {
      {{ value | translocoDate: options() }}
    }
  `,
  host: { class: 'block' },
})
export class DateTimeDisplayComponent {
  readonly date = input<Date | string | number | null | undefined>('');
  readonly options = input<DateFormatOptions>({
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}
