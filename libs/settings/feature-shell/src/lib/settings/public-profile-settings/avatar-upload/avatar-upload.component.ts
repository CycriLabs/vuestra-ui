import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { UserDto } from '@eam-js/users/api';
import { UserAvatarComponent } from '@eam-js/users/ui';
import { AvatarUploadDialogComponent } from '../avatar-upload-dialog/avatar-upload-dialog.component';

@Component({
  selector: 'avatar-upload',
  imports: [
    MatButtonModule,
    MatDialogModule,
    MatIconModule,
    UserAvatarComponent,
  ],
  templateUrl: './avatar-upload.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AvatarUploadComponent {
  readonly user = input<UserDto | null>(null);

  private readonly dialog = inject(MatDialog);

  openAvatarUploadDialog() {
    this.dialog.open<AvatarUploadDialogComponent>(AvatarUploadDialogComponent, {
      height: '370px',
      width: '400px',
    });
  }
}
