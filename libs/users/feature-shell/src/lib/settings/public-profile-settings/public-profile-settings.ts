import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { DividerComponent } from '@eam-js/components/divider';
import { ToastService } from '@eam-js/components/toast';
import { AuthService } from '@eam-js/core/auth';
import { HttpError } from '@eam-js/core/http';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { UserDto } from '@eam-js/users/api';
import { UsersApiService } from '@eam-js/users/data-access';
import { indicate } from '@eam-js/utilities/rxjs';
import { AvatarUpload } from './ui/avatar-upload';
import { PublicProfileForm } from './ui/public-profile-form';

@Component({
  selector: 'public-profile-settings',
  imports: [
    DividerComponent,
    TranslocoDirective,
    PublicProfileForm,
    AvatarUpload,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'settings.secProfile'">
      <h2 class="mat-h2 m-0">
        {{ t('publicProfile') }}
      </h2>

      <eamx-divider />

      <div class="grid grid-cols-12 gap-4 p-3">
        <div class="col-span-8">
          <public-profile-form
            [loading]="loading()"
            [user]="user()"
            (update)="onUpdate($event)"
          />
        </div>

        <div class="col-span-4">
          <avatar-upload [user]="user()" />
        </div>
      </div>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PublicProfileSettings {
  private readonly authService = inject(AuthService);
  private readonly toastService = inject(ToastService);
  private readonly usersApiService = inject(UsersApiService);

  readonly user = this.authService.user;
  readonly loading = signal(false);

  onUpdate($event: Partial<UserDto>) {
    if ($event.id) {
      this.usersApiService
        .update($event.id, $event)
        .pipe(indicate(loading => this.loading.set(loading)))
        .subscribe({
          next: () => {
            // TODO(Marc):: must the user be reloaded here?!?
            // this.authFacade.updateUser(user)
          },
          error: (error: HttpError) =>
            this.toastService.error({
              title: 'User update',
              message: `User update failed: ${error.message}`,
            }),
        });
    }
  }
}
