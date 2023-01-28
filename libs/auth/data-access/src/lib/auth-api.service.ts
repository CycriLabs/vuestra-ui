import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AuthApi, AuthCredentialsDto, AuthTokenDto } from '@eam-js/auth/api';
import { UserDto } from '@eam-js/users/api';
import { map, Observable } from 'rxjs';

/**
 * TODO(Marc): must be generified (#90)
 */
@Injectable()
export class AuthApiService extends AuthApi {
  constructor(private readonly http: HttpClient) {
    super();
  }

  signIn(authCredentials: AuthCredentialsDto): Observable<AuthTokenDto> {
    const body = new URLSearchParams();
    body.set('username', authCredentials.username);
    body.set('password', authCredentials.password);
    body.set('grant_type', 'password');
    body.set('client_id', 'eam-js');
    body.set('scope', 'openid');

    return this.http.post<AuthTokenDto>(
      AuthApi.signInEndpoint,
      body.toString(),
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      }
    );
  }

  readUser(): Observable<UserDto> {
    return this.http.get<UserDto>(AuthApi.userEndpoint).pipe(
      map(userInfo => ({
        ...userInfo,
        name: userInfo.email!,
      }))
    );
  }
}
