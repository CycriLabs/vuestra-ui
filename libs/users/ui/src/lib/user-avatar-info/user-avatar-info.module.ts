import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { UserAvatarComponent } from '../user-avatar/user-avatar.component';
import { UserAvatarInfoComponent } from './user-avatar-info.component';

@NgModule({
  imports: [CommonModule, MatIconModule, UserAvatarComponent],
  declarations: [UserAvatarInfoComponent],
  exports: [UserAvatarInfoComponent],
})
export class UserAvatarInfoModule {}
