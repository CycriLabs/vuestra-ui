import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { PopoverModule } from '@eam-js/components/popover';
import { UserAvatarModule } from '../user-avatar/user-avatar.module';
import { UserPopoverModule } from '../user-popover/user-popover.module';
import { UserAvatarGridCellComponent } from './user-avatar-grid-cell.component';

@NgModule({
  imports: [CommonModule, PopoverModule, UserAvatarModule, UserPopoverModule],
  declarations: [UserAvatarGridCellComponent],
  exports: [UserAvatarGridCellComponent],
})
export class UserAvatarGridCellModule {}
