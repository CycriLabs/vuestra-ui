import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NotificationBox } from '@eam-js/components/notification';

@Component({
  selector: 'dashboard-view',
  imports: [NotificationBox],
  template: `
    <eamx-notification-box type="info"> Coming Soon </eamx-notification-box>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardView {}
