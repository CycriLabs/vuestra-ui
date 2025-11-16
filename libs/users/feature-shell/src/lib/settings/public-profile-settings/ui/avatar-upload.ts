import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { UserDto } from '@eam-js/users/api';
import { UserAvatar } from '@eam-js/users/ui';
import { AvatarUploadDialog } from './avatar-upload-dialog';

@Component({
  selector: 'avatar-upload',
  imports: [
    MatButtonModule,
    MatDialogModule,
    MatIconModule,
    TranslocoDirective,
    UserAvatar,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'settings.secProfile'">
      <div class="mat-small text-muted mb-2">
        {{ t('profilePicture') }}
      </div>

      <div class="position-relative">
        <user-avatar class="d-block mr-3" size="xl" [user]="user()!" />

        <button
          class="position-absolute ml-2 mb-2 left-0 bottom-0"
          mat-raised-button
          (click)="openAvatarUploadDialog()"
        >
          <mat-icon>edit</mat-icon> {{ t('edit') }}
        </button>
      </div>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AvatarUpload {
  readonly user = input<UserDto | null>(null);

  private readonly dialog = inject(MatDialog);

  openAvatarUploadDialog() {
    this.dialog.open<AvatarUploadDialog>(AvatarUploadDialog, {
      height: '370px',
      width: '400px',
    });
  }
}
