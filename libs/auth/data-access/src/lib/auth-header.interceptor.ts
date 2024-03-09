import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { HttpConfiguration } from '@eam-js/common/http';
import { Observable, first, mergeMap } from 'rxjs';
import { AuthFacade } from './auth.facade';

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
        // TODO(Marc): must be more generic (#90)
        //if (tokenContext && req.url.includes(this.httpConfiguration.apiUri)) {
        if (tokenContext) {
          req = req.clone({
            headers: req.headers.set(
              'Authorization',
              'Bearer ' + tokenContext.access_token
            ),
          });
        }
        return next.handle(req);
      })
    );
  }
}
