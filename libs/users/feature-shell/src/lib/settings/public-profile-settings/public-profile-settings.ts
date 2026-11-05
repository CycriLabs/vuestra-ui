import { Component, inject } from '@angular/core';
import { Divider } from '@vuestra/components/divider';
import { ToastService } from '@vuestra/components/toast';
import { AuthService } from '@vuestra/core/auth';
import { ApiError } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { UserDto } from '@vuestra/users/api';
import { UsersApiService } from '@vuestra/users/data-access';
import { AvatarUpload } from './ui/avatar-upload';
import { PublicProfileForm } from './ui/public-profile-form';

@Component({
  selector: 'public-profile-settings',
  imports: [Divider, TranslocoDirective, PublicProfileForm, AvatarUpload],
  template: `
    <ng-container *transloco="let t; prefix: 'settings.secProfile'">
      <h2 class="text-3xl">{{ t('publicProfile') }}</h2>

      <vx-divider />

      <div class="grid grid-cols-12 gap-4 p-3">
        <div class="col-span-8">
          <public-profile-form [user]="user()" (update)="onUpdate($event)" />
        </div>

        <div class="col-span-4">
          <avatar-upload [user]="user()" />
        </div>
      </div>
    </ng-container>
  `,
})
export class PublicProfileSettings {
  private readonly authService = inject(AuthService);
  private readonly toastService = inject(ToastService);
  private readonly usersApiService = inject(UsersApiService);

  readonly user = this.authService.user;

  onUpdate($event: Partial<UserDto>) {
    if ($event.id) {
      this.usersApiService.update($event.id, $event).subscribe({
        next: () => {
          // TODO(Marc):: must the user be reloaded here?!?
          // this.authFacade.updateUser(user)
        },
        error: (error: ApiError) =>
          this.toastService.error({
            title: 'User update',
            message: `User update failed: ${error.message}`,
          }),
      });
    }
  }
}
