import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { UserDto } from '@eam-js/users/api';
import { AvatarUploadDialogComponent } from '../avatar-upload-dialog/avatar-upload-dialog.component';

@Component({
  selector: 'avatar-upload-form',
  templateUrl: './avatar-upload-form.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AvatarUploadFormComponent {
  @Input() user: UserDto | null = null;

  constructor(private readonly dialog: MatDialog) {}

  openAvatarUploadDialog() {
    this.dialog.open<AvatarUploadDialogComponent>(AvatarUploadDialogComponent, {
      height: '340px',
      width: '400px',
    });
  }
}
