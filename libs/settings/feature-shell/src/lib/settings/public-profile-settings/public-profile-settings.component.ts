import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatDividerModule } from '@angular/material/divider';
import { AuthFacade } from '@eam-js/auth/data-access';
import { HttpError } from '@eam-js/common/http';
import { ToastModule, ToastService } from '@eam-js/components/toast';
import { UserDto } from '@eam-js/users/api';
import { UsersApiService } from '@eam-js/users/data-access';
import { indicate } from '@eam-js/utilities/rxjs';
import { BehaviorSubject } from 'rxjs';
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
  user$ = this.authFacade.user$;
  loading$ = new BehaviorSubject<boolean>(false);

  constructor(
    private readonly authFacade: AuthFacade,
    private readonly usersApiService: UsersApiService,
    private readonly toastService: ToastService
  ) {}

  onUpdate($event: Partial<UserDto>) {
    if ($event.id) {
      this.usersApiService
        .update($event.id, $event)
        .pipe(indicate(loading => this.loading$.next(loading)))
        .subscribe({
          next: user => this.authFacade.updateUser(user),
          error: (error: HttpError) =>
            this.toastService.error({
              title: 'User update',
              message: `User update failed: ${error.message}`,
            }),
        });
    }
  }
}
