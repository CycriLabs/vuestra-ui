import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
} from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, Observable, throwError } from 'rxjs';
import { HttpErrorHandler } from './http-error-handler.service';

@Injectable()
export class HttpErrorInterceptor implements HttpInterceptor {
  private readonly httpErrorHandler = inject(HttpErrorHandler);

  intercept(
    request: HttpRequest<unknown>,
    next: HttpHandler
  ): Observable<HttpEvent<unknown>> {
    return next.handle(request).pipe(
      catchError((errResponse: unknown) => {
        if (errResponse instanceof HttpErrorResponse) {
          return throwError(() =>
            this.httpErrorHandler.createApiError(errResponse, request)
          );
        }
        return throwError(() => errResponse);
      })
    );
  }
}
