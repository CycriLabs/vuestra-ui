import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { PopoverModule } from '@eam-js/components/popover';
import { UserAvatarComponent } from '../user-avatar/user-avatar.component';
import { UserPopoverModule } from '../user-popover/user-popover.module';
import { UserAvatarGridCellComponent } from './user-avatar-grid-cell.component';

@NgModule({
  imports: [
    CommonModule,
    PopoverModule,
    UserAvatarComponent,
    UserPopoverModule,
  ],
  declarations: [UserAvatarGridCellComponent],
  exports: [UserAvatarGridCellComponent],
})
export class UserAvatarGridCellModule {}
