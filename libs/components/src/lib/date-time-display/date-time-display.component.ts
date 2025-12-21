import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'eamx-date-time',
  imports: [DatePipe],
  template: `{{ date() | date: format() }}`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class DateTimeDisplayComponent {
  readonly date = input<Date | string | number | null | undefined>('');
  readonly format = input<string>('yyyy-MM-dd HH:mm:ss');
}
