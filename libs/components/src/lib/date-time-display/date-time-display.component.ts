import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'eamx-date-time',
  imports: [DatePipe],
  template: `{{ date() | date: format() }}`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'd-block' },
})
export class DateTimeDisplayComponent {
  readonly date = input<Date | string | number | undefined>('');
  readonly format = input<string>('yyyy-MM-dd HH:mm:ss');
}
