import { Component, inject, input } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { Dialog } from '@vuestra/components/dialog';
import { Icon } from '@vuestra/components/icon';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { UserDto } from '@vuestra/users/api';
import { UserAvatar } from '@vuestra/users/ui';
import { AvatarUploadDialog } from './avatar-upload-dialog';

@Component({
  selector: 'avatar-upload',
  imports: [TranslocoDirective, Button, Icon, UserAvatar],
  template: `
    <ng-container *transloco="let t; prefix: 'settings.secProfile'">
      <div class="text-muted-foreground mb-2 text-xs">
        {{ t('profilePicture') }}
      </div>

      <div class="relative">
        <user-avatar class="mr-3 block" size="xl" [user]="user()!" />

        <button
          class="absolute bottom-0 left-0 mb-2 ml-2"
          vx-button
          (click)="openAvatarUploadDialog()"
        >
          <vx-icon>edit</vx-icon> {{ t('edit') }}
        </button>
      </div>
    </ng-container>
  `,
})
export class AvatarUpload {
  readonly user = input<UserDto | null>(null);

  private readonly dialog = inject(Dialog);

  openAvatarUploadDialog() {
    this.dialog.open(AvatarUploadDialog, {
      height: '370px',
      width: '400px',
    });
  }
}
