import { inject } from '@angular/core';
import { AuthService } from '@eam-js/core/auth';
import { injectQuery } from '@eam-js/core/http';
import { USERS_KEYS, UsersApiService } from '@eam-js/users/data-access';
import { lastValueFrom } from 'rxjs';

export class ViewProfileStore {
  private readonly authService = inject(AuthService);
  private readonly usersApiService = inject(UsersApiService);

  user = injectQuery(() => ({
    queryKey: USERS_KEYS.user(this.authService.user()!.id),
    queryFn: () =>
      lastValueFrom(this.usersApiService.readById(this.authService.user()!.id)),
  }));
}
