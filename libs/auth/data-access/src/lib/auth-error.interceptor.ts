import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AuthApi } from '@eam-js/auth/api';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AuthFacade } from './+state/auth.facade';

@Injectable()
export class AuthErrorInterceptor implements HttpInterceptor {
  constructor(private readonly authFacade: AuthFacade) {}

  intercept(
    request: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    return next.handle(request).pipe(
      catchError((errResponse: any) => {
        if (errResponse instanceof HttpErrorResponse) {
          const isTokenRequest = this.isTokenRequest(request);
          const isAuthRequest = this.isAuthEndpoint(request);
          switch (errResponse.status) {
            case 401:
              if (isTokenRequest && !isAuthRequest) {
                this.authFacade.signOut();
              }
              break;
          }
        }
        return throwError(() => errResponse);
      })
    );
  }

  private isTokenRequest(request: HttpRequest<any>): boolean {
    const isTokenRequest = request.headers.get('Authorization');
    return Boolean(isTokenRequest);
  }

  private isAuthEndpoint(request: HttpRequest<any>): boolean {
    return request.url.includes(AuthApi.signInEndpoint);
  }
}
