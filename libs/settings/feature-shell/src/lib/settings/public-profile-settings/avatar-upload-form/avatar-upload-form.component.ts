import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { UserDto } from '@eam-js/users/api';

@Component({
  selector: 'avatar-upload-form',
  templateUrl: './avatar-upload-form.component.html',
  styleUrls: ['./avatar-upload-form.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AvatarUploadFormComponent {
  @Input() user: UserDto | null = null;
}
