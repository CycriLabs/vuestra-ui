import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { type PersonDto } from '@eam-js/persons/api';
import { UserDto, UsersApi } from '@eam-js/users/api';
import { Observable } from 'rxjs';

export const USERS_KEYS = {
  all: () => ['users'] as const,
  me: () => [...USERS_KEYS.all(), 'me'] as const,
};

@Injectable({ providedIn: 'root' })
export class UsersApiService {
  private readonly http = inject(HttpClient);
  private readonly api = inject(UsersApi);

  me(): Observable<PersonDto> {
    return this.http.get<PersonDto>(this.api.queries.me());
  }

  update(id: string, body: Partial<UserDto>): Observable<UserDto> {
    return this.http.patch<UserDto>(`users/${id}`, body);
  }

  uploadAvatar(id: string, file: File): Observable<UserDto> {
    const data = new FormData();
    data.append('avatar', file);
    return this.http.post<UserDto>(`users/${id}/avatars`, data);
  }
}
