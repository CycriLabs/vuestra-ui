import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { AvatarModule } from '@eam-js/components/avatar';
import { UserAvatarInfoComponent } from './user-avatar-info.component';

@NgModule({
  imports: [CommonModule, MatIconModule, AvatarModule],
  declarations: [UserAvatarInfoComponent],
  exports: [UserAvatarInfoComponent],
})
export class UserAvatarInfoModule {}
