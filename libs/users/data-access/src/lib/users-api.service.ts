import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { UserDto } from '@eam-js/users/api';
import { Observable } from 'rxjs';

export const USERS_KEYS = {
  all: () => ['users'] as const,
  user: (id: string) => ['users', id] as const,
};

@Injectable({ providedIn: 'root' })
export class UsersApiService {
  private readonly http = inject(HttpClient);

  readById(id: string): Observable<UserDto> {
    return this.http.get<UserDto>(`users/${id}`);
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
