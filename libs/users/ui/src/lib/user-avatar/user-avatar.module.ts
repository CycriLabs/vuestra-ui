import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { AvatarModule } from '@eam-js/components/avatar';
import { UserAvatarComponent } from './user-avatar.component';

@NgModule({
  imports: [CommonModule, AvatarModule],
  declarations: [UserAvatarComponent],
  exports: [UserAvatarComponent],
})
export class UserAvatarModule {}
