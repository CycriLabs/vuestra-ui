import { inject, Service } from '@angular/core';
import { AccessApi, ProfilePermissionsDto } from '@vuestra/access/api';
import { RequestBuilder } from '@vuestra/core/http';
import { Observable } from 'rxjs';

export const ACCESS_KEYS = {
  all: () => ['access'] as const,
  myPermissions: (userId: string | undefined) =>
    [...ACCESS_KEYS.all(), 'my-permissions', userId] as const,
};

@Service()
export class AccessApiService {
  private readonly rb = inject(RequestBuilder);

  /** The permissions the current user holds through their roles. */
  myPermissions(): Observable<ProfilePermissionsDto> {
    return this.rb.get<ProfilePermissionsDto>(AccessApi.QUERY_MY_PERMISSIONS);
  }
}
