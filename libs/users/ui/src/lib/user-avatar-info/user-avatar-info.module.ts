import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { AvatarModule } from '@eam-js/components/avatar';
import { UserAvatarInfoComponent } from './user-avatar-info.component';

@NgModule({
  imports: [CommonModule, AvatarModule],
  declarations: [UserAvatarInfoComponent],
  exports: [UserAvatarInfoComponent],
})
export class UserAvatarInfoModule {}
