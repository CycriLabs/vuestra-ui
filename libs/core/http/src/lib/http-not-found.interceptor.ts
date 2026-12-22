import {
  HttpContextToken,
  HttpErrorResponse,
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
} from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, Observable, throwError } from 'rxjs';

export const REDIRECT_ON_404 = new HttpContextToken<boolean>(() => false);

@Injectable()
export class HttpNotFoundInterceptor implements HttpInterceptor {
  private readonly router = inject(Router);

  intercept(
    request: HttpRequest<unknown>,
    next: HttpHandler
  ): Observable<HttpEvent<unknown>> {
    return next.handle(request).pipe(
      catchError(errResponse => {
        if (
          errResponse instanceof HttpErrorResponse &&
          errResponse.status === 404 &&
          request.context.get(REDIRECT_ON_404)
        ) {
          // the broken URL must not stay in the history: going back to it would
          // only redirect here again
          this.router.navigate(['/not-found'], { replaceUrl: true });
        }
        return throwError(() => errResponse);
      })
    );
  }
}
