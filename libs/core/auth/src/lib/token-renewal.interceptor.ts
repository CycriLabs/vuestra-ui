import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
} from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { OAuthModuleConfig } from 'angular-oauth2-oidc';
import { from, Observable, switchMap } from 'rxjs';
import { AuthService } from './auth.service';

/**
 * Lets requests to the backend wait for a new access token if theirs has
 * expired, e.g. after standby, when no timer could renew it.
 */
@Injectable()
export class TokenRenewalInterceptor implements HttpInterceptor {
  private readonly authService = inject(AuthService);
  private readonly config = inject(OAuthModuleConfig);

  intercept(
    request: HttpRequest<unknown>,
    next: HttpHandler
  ): Observable<HttpEvent<unknown>> {
    return this.isBackend(request.url) && this.authService.isTokenExpired()
      ? from(this.authService.renewToken()).pipe(
          switchMap(() => next.handle(request))
        )
      : next.handle(request);
  }

  private isBackend(url: string): boolean {
    return (
      // the renewal itself must not wait for the renewal
      !this.authService.isIdentityProvider(url) &&
      !!this.config.resourceServer.allowedUrls?.some(allowed =>
        url.toLowerCase().startsWith(allowed.toLowerCase())
      )
    );
  }
}
