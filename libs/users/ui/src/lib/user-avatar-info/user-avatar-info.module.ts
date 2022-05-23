import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { UserAvatarModule } from '../user-avatar/user-avatar.module';
import { UserAvatarInfoComponent } from './user-avatar-info.component';

@NgModule({
  imports: [CommonModule, MatIconModule, UserAvatarModule],
  declarations: [UserAvatarInfoComponent],
  exports: [UserAvatarInfoComponent],
})
export class UserAvatarInfoModule {}
