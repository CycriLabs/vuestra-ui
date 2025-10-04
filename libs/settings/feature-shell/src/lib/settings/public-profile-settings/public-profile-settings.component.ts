import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { MatDividerModule } from '@angular/material/divider';
import { ToastService } from '@eam-js/components/toast';
import { AuthService } from '@eam-js/core/auth';
import { HttpError } from '@eam-js/core/http';
import { UserDto } from '@eam-js/users/api';
import { UsersApiService } from '@eam-js/users/data-access';
import { indicate } from '@eam-js/utilities/rxjs';
import { AvatarUploadComponent } from './avatar-upload/avatar-upload.component';
import { PublicProfileFormComponent } from './public-profile-form/public-profile-form.component';

@Component({
  selector: 'public-profile-settings',
  imports: [
    MatDividerModule,
    PublicProfileFormComponent,
    AvatarUploadComponent,
  ],
  template: `
    <h2 class="mat-h2 mb-0">Public profile</h2>

    <mat-divider class="mb-3" />

    <div class="grid">
      <div class="col-8">
        <public-profile-form
          [loading]="loading()"
          [user]="user()"
          (update)="onUpdate($event)"
        />
      </div>

      <div class="col-4">
        <avatar-upload [user]="user()" />
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PublicProfileSettingsComponent {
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
          next: user => {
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
