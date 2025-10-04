import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { MatIcon } from '@angular/material/icon';

export declare type NOTIFICATION_TYPE =
  | 'error'
  | 'info'
  | 'success'
  | 'warning';

const iconMap = {
  info: 'notifications_none',
  warning: 'priority_high',
  success: 'done',
  error: 'clear',
};

@Component({
  selector: 'eamx-notification',
  imports: [MatIcon],
  template: `
    <div class="notification d-flex {{ type() }}">
      <div class="icon d-flex align-items-center justify-content-center">
        <mat-icon>{{ icon() }}</mat-icon>
      </div>
      <div class="p-3 flex-grow-1">
        <ng-content />
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrls: ['notification.component.scss'],
  host: { class: 'd-block' },
})
export class NotificationComponent {
  readonly type = input<NOTIFICATION_TYPE>('info');

  readonly icon = computed(() => iconMap[this.type()]);
}
