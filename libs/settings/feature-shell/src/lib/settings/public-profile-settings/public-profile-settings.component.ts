import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { MatDividerModule } from '@angular/material/divider';
import { ToastModule, ToastService } from '@eam-js/components/toast';
import { AuthService } from '@eam-js/core/auth';
import { HttpError } from '@eam-js/core/http';
import { UserDto } from '@eam-js/users/api';
import { UsersApiService } from '@eam-js/users/data-access';
import { indicate } from '@eam-js/utilities/rxjs';
import { AvatarUploadComponent } from './avatar-upload/avatar-upload.component';
import { PublicProfileFormComponent } from './public-profile-form/public-profile-form.component';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    MatDividerModule,
    ToastModule,
    PublicProfileFormComponent,
    AvatarUploadComponent,
  ],
  selector: 'public-profile-settings',
  templateUrl: './public-profile-settings.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class PublicProfileSettingsComponent {
  user = this.authService.user;
  loading = signal(false);

  constructor(
    private readonly authService: AuthService,
    private readonly usersApiService: UsersApiService,
    private readonly toastService: ToastService
  ) {}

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
