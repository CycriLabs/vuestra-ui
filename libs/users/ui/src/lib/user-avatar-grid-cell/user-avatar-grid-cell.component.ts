import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  ICellRendererAngularComp,
  ICellRendererParams,
} from '@eam-js/components/data-grid';
import { UserDto } from '@eam-js/users/api';

@Component({
  selector: 'user-avatar-grid-cell',
  templateUrl: './user-avatar-grid-cell.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'd-inline-block py-2' },
})
export class UserAvatarGridCellComponent implements ICellRendererAngularComp {
  user: UserDto = { id: -1, name: 'Not available' };

  agInit(params: ICellRendererParams): void {
    if (params.value) {
      this.user = params.value;
    }
  }

  refresh(): boolean {
    return false;
  }
}
