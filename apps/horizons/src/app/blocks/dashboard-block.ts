import { Component } from '@angular/core';
import { NotificationBox } from '@eam-js/components/notification';

@Component({
  selector: 'dashboard-block',
  imports: [NotificationBox],
  template: `
    <vx-notification-box type="info"> Coming Soon </vx-notification-box>
  `,
})
export class DashboardBlock {}
