import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NotificationBox } from '@eam-js/components/notification';

@Component({
  selector: 'dashboard-view',
  imports: [NotificationBox],
  template: `
    <vx-notification-box type="info"> Coming Soon </vx-notification-box>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardView {}
