import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { UserAvatarModule } from '../user-avatar/user-avatar.module';
import { UserAvatarGridCellComponent } from './user-avatar-grid-cell.component';

@NgModule({
  imports: [CommonModule, UserAvatarModule],
  declarations: [UserAvatarGridCellComponent],
  exports: [UserAvatarGridCellComponent],
})
export class UserAvatarGridCellModule {}
