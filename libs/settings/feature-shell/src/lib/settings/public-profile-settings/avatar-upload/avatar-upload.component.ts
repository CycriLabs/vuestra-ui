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
  template: `
    <div class="mat-small text-muted mb-2">Profile picture</div>

    <div class="position-relative">
      <user-avatar class="d-block mr-3" size="xl" [user]="user()!" />

      <button
        class="position-absolute ml-2 mb-2 left-0 bottom-0"
        mat-raised-button
        (click)="openAvatarUploadDialog()"
      >
        <mat-icon>edit</mat-icon> Edit
      </button>
    </div>
  `,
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
