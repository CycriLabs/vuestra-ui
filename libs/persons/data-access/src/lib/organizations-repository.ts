import { inject, Service } from '@angular/core';
import { queryOptions } from '@vuestra/core/http';
import { PersonStatus } from '@vuestra/persons/api';
import { lastValueFrom, map } from 'rxjs';
import {
  ORGANIZATIONS_KEYS,
  OrganizationsApiService,
} from './organizations-api.service';

/**
 * Queries of organizations. Pages share the cache entries of these queries, so
 * every key has exactly one query function and data shape.
 */
@Service()
export class OrganizationsRepository {
  private readonly service = inject(OrganizationsApiService);

  /** The organizations of the current person, all of them without status. */
  organizations(status?: PersonStatus) {
    return queryOptions({
      queryKey: ORGANIZATIONS_KEYS.list(status),
      queryFn: () =>
        lastValueFrom(
          this.service.list(status).pipe(map(response => response.data))
        ),
    });
  }
}
