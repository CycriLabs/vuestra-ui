import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

export declare type NOTIFICATION_TYPE =
  | 'error'
  | 'info'
  | 'success'
  | 'warning';

@Component({
  standalone: true,
  imports: [MatIconModule],
  selector: 'eamx-notification',
  templateUrl: 'notification.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrls: ['notification.component.scss'],
  host: { class: 'd-block' },
})
export class NotificationComponent {
  @Input() set type(value: NOTIFICATION_TYPE) {
    if (
      !value &&
      value !== 'error' &&
      value !== 'info' &&
      value !== 'success' &&
      value !== 'warning'
    ) {
      this._type = 'info';
    } else {
      this._type = value;
    }
  }

  get type() {
    return this._type;
  }

  private _type: NOTIFICATION_TYPE = 'info';

  get icon() {
    switch (this.type) {
      case 'info':
        return 'notifications_none';
      case 'warning':
        return 'priority_high';
      case 'success':
        return 'done';
      case 'error':
        return 'clear';
    }
  }
}
