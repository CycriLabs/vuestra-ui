import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { UserDto } from '@eam-js/users/api';

@Component({
  selector: 'user-popover',
  templateUrl: './user-popover.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserPopoverComponent {
  @Input() user: UserDto | null = null;

  openProfile() {}
}
