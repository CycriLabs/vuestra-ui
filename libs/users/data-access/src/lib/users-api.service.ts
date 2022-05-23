import { Injectable } from '@angular/core';
import { HttpClientService } from '@eam-js/common/http';
import { UserDto } from '@eam-js/users/api';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class UsersApiService {
  constructor(private readonly http: HttpClientService) {}

  readById(id: number): Observable<UserDto> {
    return this.http.get<UserDto>(`users/${id}`);
  }

  update(id: number, body: Partial<UserDto>): Observable<UserDto> {
    return this.http.patch<UserDto>(`users/${id}`, body);
  }

  uploadAvatar(id: number, file: File): Observable<UserDto> {
    const data = new FormData();
    data.append('avatar', file);
    return this.http.post<UserDto>(`users/${id}/avatars`, data);
  }
}
