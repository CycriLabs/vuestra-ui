import { inject, Injectable } from '@angular/core';
import { RequestBuilder } from '@eam-js/core/http';
import { type PersonDto } from '@eam-js/persons/api';
import { UserDto, UsersApi } from '@eam-js/users/api';
import { Observable } from 'rxjs';

export const USERS_KEYS = {
  all: () => ['users'] as const,
  me: () => [...USERS_KEYS.all(), 'me'] as const,
};

@Injectable({ providedIn: 'root' })
export class UsersApiService {
  private readonly rb = inject(RequestBuilder);

  me(): Observable<PersonDto> {
    return this.rb.get<PersonDto>(UsersApi.QUERY_ME);
  }

  update(id: string, body: Partial<UserDto>): Observable<UserDto> {
    return this.rb.patch<UserDto, Partial<UserDto>>(
      UsersApi.UPDATE,
      {
        value: body,
      },
      {
        path: { id },
      }
    );
  }

  uploadAvatar(id: string, file: File): Observable<UserDto> {
    const data = new FormData();
    data.append('avatar', file);
    return this.rb.post<UserDto, FormData>(
      UsersApi.UPLOAD_AVATAR,
      {
        value: data,
      },
      {
        path: { id },
      }
    );
  }
}
