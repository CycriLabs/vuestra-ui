import { inject, Service } from '@angular/core';
import { queryOptions } from '@vuestra/core/http';
import { milliseconds } from '@vuestra/core/time';
import { lastValueFrom } from 'rxjs';
import { USERS_KEYS, UsersApiService } from './users-api.service';

/**
 * Time in milliseconds before person data is considered stale.
 */
const STALE_TIME_MS = milliseconds({ minutes: 15 });

@Service()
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
