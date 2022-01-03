import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AuthFacade } from '@eam-js/auth/data-access';
import { HttpConfiguration } from '@eam-js/common/http';
import { first, mergeMap, Observable } from 'rxjs';

@Injectable()
export class AuthHeaderInterceptor implements HttpInterceptor {
  constructor(
    private readonly authFacade: AuthFacade,
    private readonly httpConfiguration: HttpConfiguration
  ) {}

  intercept(
    req: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    return this.authFacade.tokenContext$.pipe(
      first(),
      mergeMap(tokenContext => {
        if (tokenContext && req.url.includes(this.httpConfiguration.apiUri)) {
          req = req.clone({
            headers: req.headers.set(
              'Authorization',
              'Bearer ' + tokenContext.token
            ),
          });
        }
        return next.handle(req);
      })
    );
  }
}
