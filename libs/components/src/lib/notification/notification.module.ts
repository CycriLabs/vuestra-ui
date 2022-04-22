import { NgModule } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { NotificationComponent } from './notification.component';

@NgModule({
  imports: [MatIconModule],
  declarations: [NotificationComponent],
  exports: [NotificationComponent],
})
export class NotificationModule {}
