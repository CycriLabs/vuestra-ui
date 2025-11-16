import { inject, Injectable } from '@angular/core';
import { queryOptions } from '@eam-js/core/http';
import { milliseconds } from '@eam-js/core/time';
import { lastValueFrom } from 'rxjs';
import { USERS_KEYS, UsersApiService } from './users-api.service';

/**
 * Time in milliseconds before person data is considered stale.
 */
const STALE_TIME_MS = milliseconds({ minutes: 15 });

@Injectable({ providedIn: 'root' })
export class UsersRepository {
  private readonly client = inject(UsersApiService);

  user() {
    return queryOptions({
      queryKey: USERS_KEYS.me(),
      queryFn: () => lastValueFrom(this.client.me()),
      staleTime: STALE_TIME_MS,
    });
  }
}
