import { Injectable } from '@angular/core';
import { AuthApi, AuthCredentialsDto, AuthTokenDto } from '@eam-js/auth/api';
import { HttpClientService } from '@eam-js/common/http';
import { UserDto } from '@eam-js/users/api';
import { Observable } from 'rxjs';

@Injectable()
export class AuthApiService extends AuthApi {
  constructor(private readonly http: HttpClientService) {
    super();
  }

  signIn(authCredentials: AuthCredentialsDto): Observable<AuthTokenDto> {
    return this.http.post<AuthTokenDto>(
      AuthApi.signInEndpoint,
      authCredentials
    );
  }

  readUser(): Observable<UserDto> {
    return this.http.get<UserDto>(AuthApi.userEndpoint);
  }
}
