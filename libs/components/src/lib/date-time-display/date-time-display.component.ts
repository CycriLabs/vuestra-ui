import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

@Component({
  standalone: true,
  imports: [DatePipe],
  selector: 'eamx-date-time',
  template: `{{ date | date: format }}`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'd-block' },
})
export class DateTimeDisplayComponent {
  @Input() date?: Date | string | number = '';
  @Input() format?: string = 'yyyy-MM-dd HH:mm:ss';
}
