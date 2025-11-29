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
    <div class="notification flex {{ type() }}">
      <div class="icon flex items-center justify-center">
        <mat-icon>{{ icon() }}</mat-icon>
      </div>
      <div class="grow p-3">
        <ng-content />
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrls: ['notification.component.scss'],
  host: { class: 'block' },
})
export class NotificationComponent {
  readonly type = input<NOTIFICATION_TYPE>('info');

  readonly icon = computed(() => iconMap[this.type()]);
}
