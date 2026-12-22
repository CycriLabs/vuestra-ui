import { inject, Service } from '@angular/core';
import {
  AccessApi,
  PrincipalDto,
  ProfilePermissionsDto,
} from '@vuestra/access/api';
import { CollectionDto } from '@vuestra/backend/api';
import { RequestBuilder } from '@vuestra/core/http';
import { Observable } from 'rxjs';

export const ACCESS_KEYS = {
  all: () => ['access'] as const,
  myPermissions: (userId: string | undefined) =>
    [...ACCESS_KEYS.all(), 'my-permissions', userId] as const,
  principals: (search: string) =>
    [...ACCESS_KEYS.all(), 'principals', search] as const,
};

@Service()
export class AccessApiService {
  private readonly rb = inject(RequestBuilder);

  /** The permissions the current user holds through their roles. */
  myPermissions(): Observable<ProfilePermissionsDto> {
    return this.rb.get<ProfilePermissionsDto>(AccessApi.QUERY_MY_PERMISSIONS);
  }

  /**
   * Persons and organizations to share entities with: the user's active
   * organizations and colleagues matching the search, any other person only
   * by exact email.
   */
  principals(search = ''): Observable<CollectionDto<PrincipalDto>> {
    return this.rb.get<CollectionDto<PrincipalDto>>(
      AccessApi.QUERY_PRINCIPALS,
      { query: { search } }
    );
  }
}
