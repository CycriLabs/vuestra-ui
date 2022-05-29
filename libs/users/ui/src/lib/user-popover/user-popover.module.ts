import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { UserAvatarInfoModule } from '../user-avatar-info/user-avatar-info.module';
import { UserPopoverComponent } from './user-popover.component';

@NgModule({
  imports: [CommonModule, MatButtonModule, UserAvatarInfoModule],
  declarations: [UserPopoverComponent],
  exports: [UserPopoverComponent],
})
export class UserPopoverModule {}
