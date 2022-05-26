import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { UserDto } from '@eam-js/users/api';
import { AvatarUploadDialogComponent } from '../avatar-upload-dialog/avatar-upload-dialog.component';

@Component({
  selector: 'avatar-upload',
  templateUrl: './avatar-upload.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AvatarUploadComponent {
  @Input() user: UserDto | null = null;

  constructor(private readonly dialog: MatDialog) {}

  openAvatarUploadDialog() {
    this.dialog.open<AvatarUploadDialogComponent>(AvatarUploadDialogComponent, {
      height: '370px',
      width: '400px',
    });
  }
}
