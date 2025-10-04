import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  ICellRendererAngularComp,
  ICellRendererParams,
} from '@eam-js/components/data-grid';
import { PopoverModule } from '@eam-js/components/popover';
import { UserDto } from '@eam-js/users/api';
import { UserAvatarComponent } from '../user-avatar/user-avatar.component';
import { UserPopoverComponent } from '../user-popover/user-popover.component';

@Component({
  selector: 'user-avatar-grid-cell',
  imports: [PopoverModule, UserAvatarComponent, UserPopoverComponent],
  template: `
    <user-avatar
      class="cursor-pointer"
      [eamxPopoverTriggerFor]="userPopover"
      [user]="user"
    />

    <ng-template #userPopover>
      <user-popover class="d-block" [user]="user" />
    </ng-template>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'd-inline-block py-2' },
})
export class UserAvatarGridCellComponent implements ICellRendererAngularComp {
  user: UserDto = { id: '', name: 'Not available' };

  agInit(params: ICellRendererParams): void {
    if (params.value) {
      this.user = params.value;
    }
  }

  refresh(): boolean {
    return false;
  }
}
