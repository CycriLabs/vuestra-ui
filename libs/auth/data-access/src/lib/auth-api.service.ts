import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { AuthApi, AuthCredentialsDto, AuthTokenDto } from '@eam-js/auth/api';
import { ENVIRONMENT_CONFIG } from '@eam-js/core/environment-config';
import { UserDto } from '@eam-js/users/api';
import { Observable, map } from 'rxjs';

/**
 * TODO(Marc): must be generified (#90)
 */
@Injectable()
export class AuthApiService extends AuthApi {
  #http = inject(HttpClient);
  #appConfig = inject(ENVIRONMENT_CONFIG);

  signIn(authCredentials: AuthCredentialsDto): Observable<AuthTokenDto> {
    const body = new URLSearchParams();
    body.set('username', authCredentials.username);
    body.set('password', authCredentials.password);
    body.set('grant_type', 'password');
    body.set('client_id', 'eam-js');
    body.set('scope', 'openid');

    return this.#http.post<AuthTokenDto>(
      this.#getUrl(AuthApi.signInEndpoint),
      body.toString(),
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      }
    );
  }

  readUser(): Observable<UserDto> {
    return this.#http.get<UserDto>(this.#getUrl(AuthApi.userEndpoint)).pipe(
      map(userInfo => ({
        ...userInfo,
        name: userInfo.email!,
      }))
    );
  }

  #getUrl(url: string): string {
    return `${this.#appConfig.authUrl}/${url}`;
  }
}
