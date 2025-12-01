import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
} from '@angular/core';
import { Button } from '@eam-js/components/button';
import { MatDialog, MatDialogModule } from '@eam-js/components/dialog';
import { Icon } from '@eam-js/components/icon';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { UserDto } from '@eam-js/users/api';
import { UserAvatar } from '@eam-js/users/ui';
import { AvatarUploadDialog } from './avatar-upload-dialog';

@Component({
  selector: 'avatar-upload',
  imports: [MatDialogModule, TranslocoDirective, Button, Icon, UserAvatar],
  template: `
    <ng-container *transloco="let t; prefix: 'settings.secProfile'">
      <div class="mat-small text-muted mb-2">
        {{ t('profilePicture') }}
      </div>

      <div class="relative">
        <user-avatar class="mr-3 block" size="xl" [user]="user()!" />

        <button
          class="absolute bottom-0 left-0 mb-2 ml-2"
          eamx-button
          (click)="openAvatarUploadDialog()"
        >
          <eamx-icon>edit</eamx-icon> {{ t('edit') }}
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
